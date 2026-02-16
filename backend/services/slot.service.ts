/**
 * Slot Service
 * -------------
 * Calculates aggregated available appointment slots
 * for a given date and timezone.
 */

import { format, addMinutes } from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import prisma from "../utils/prisma";
import logger from "../utils/logger";

const SLOT_DURATION_MINUTES = 30;

/**
 * Format UTC slot time into user-friendly local time
 * Example: "09:00 AM"
 */
const formatSlotTime = (utcDate: Date, timezone: string): string => {
  const localDate = toZonedTime(utcDate, timezone);
  return format(localDate, "hh:mm a");
};

/**
 * Get aggregated available slots for a given date & timezone
 *
 * @param dateString YYYY-MM-DD
 * @param timezone   e.g. "Asia/Kolkata"
 */
const getAvailableSlots = async (
  dateString: string,
  timezone: string
): Promise<Array<{
  time: string;
  totalSlots: number;
  slotStartUtc?: string; // Optional for now to avoid breaking other things if any
  availableDoctors: Array<{
    doctorId: string;
    doctorName: string;
    hospitalId: string;
    hospitalName: string;
  }>
}>> => {
  try {
    logger.info(`Fetching slots for ${dateString} (${timezone})`);

    /**
     * 1️⃣ Fetch active hospitals → active doctors → schedules
     */
    const hospitals = await prisma.hospital.findMany({
      where: {
        timezone,
        isActive: true,
      },
      include: {
        doctors: {
          where: { isActive: true },
          include: {
            schedules: true,
            leaves: {
              where: {
                date: new Date(dateString)
              }
            }
          },
        },
      },
    });

    if (!hospitals.length) return [];

    const doctors = hospitals.flatMap((h) => h.doctors.map(d => ({ ...d, hospital: h })));
    if (!doctors.length) return [];

    /**
     * 2️⃣ Convert selected date to UTC day range
     */
    const dayStartUtc = fromZonedTime(`${dateString} 00:00:00`, timezone);
    const dayEndUtc = fromZonedTime(`${dateString} 23:59:59`, timezone);

    /**
     * 3️⃣ Fetch overlapping appointments
     */
    const doctorIds = doctors.map((d) => d.id);

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: { in: doctorIds },
        status: { not: "CANCELLED" },
        appointmentStart: { lt: dayEndUtc },
        appointmentEnd: { gt: dayStartUtc },
      },
      select: {
        doctorId: true,
        appointmentStart: true,
        appointmentEnd: true,
      },
    });

    /**
     * 4️⃣ Iterate through day in 30-minute chunks
     */
    const aggregatedSlots: Record<string, {
      time: string;
      availableDoctors: Array<{
        doctorId: string;
        doctorName: string;
        hospitalId: string;
        hospitalName: string;
      }>
    }> = {};

    let currentSlotUtc = dayStartUtc;

    while (currentSlotUtc < dayEndUtc) {
      const slotEndUtc = addMinutes(
        currentSlotUtc,
        SLOT_DURATION_MINUTES
      );

      for (const doctor of doctors) {
        // Check if doctor is on leave
        if (doctor.leaves.length > 0) continue;

        const localSlot = toZonedTime(currentSlotUtc, timezone);
        const localDay = localSlot.getDay(); // 0–6
        const localTime = format(localSlot, "HH:mm:ss");


        const schedule = doctor.schedules.find(
          (s) => s.dayOfWeek === localDay
        );

        if (!schedule) continue;

        // Extract schedule time (stored as @db.Time)
        const scheduleStart = format(
          toZonedTime(schedule.startTime, "UTC"),
          "HH:mm:ss"
        );
        const scheduleEnd = format(
          toZonedTime(schedule.endTime, "UTC"),
          "HH:mm:ss"
        );


        // Check if doctor works in this slot
        const slotDate = new Date(dateString); // "YYYY-MM-DD" is parseable

        // Handle optional date range
        if (schedule.startDate && slotDate < schedule.startDate) continue;
        if (schedule.endDate && slotDate > schedule.endDate) continue;

        if (localTime >= scheduleStart && localTime < scheduleEnd) {
          const timeLabel = formatSlotTime(currentSlotUtc, timezone);

          // Initialize slot if not exists (so it appears even if booked)
          if (!aggregatedSlots[timeLabel]) {
            aggregatedSlots[timeLabel] = {
              time: timeLabel,
              availableDoctors: []
            };
          }

          // Check booking overlap
          const isBooked = appointments.some(
            (appt) =>
              appt.doctorId === doctor.id &&
              appt.appointmentStart < slotEndUtc &&
              appt.appointmentEnd > currentSlotUtc
          );

          if (!isBooked) {
            aggregatedSlots[timeLabel].availableDoctors.push({
              doctorId: doctor.id,
              doctorName: doctor.name,
              hospitalId: doctor.hospital.id,
              hospitalName: doctor.hospital.name
            });
          }
        }
      }

      currentSlotUtc = slotEndUtc;
    }

    // Convert map to array and compute totalSlots
    const result = Object.values(aggregatedSlots).map(slot => ({
      ...slot,
      totalSlots: slot.availableDoctors.length
    }));

    // Sort by time (simple string sort might fail for AM/PM, so ideally sort by index or retain order from loop)
    // Since we iterated chronologically, let's just assume the Object.values might be out of order?
    // Actually, iterating chronologically and building an array is safer than a map if we want order preserved.
    // Let's refactor slightly to preserve order or just accept that we might need to sort.
    // Given the map approach above, keys are strings "09:00 AM". Iteration order of keys is not guaranteed.
    // However, we iterated `currentSlotUtc` in order. Let's filter the chronological list instead.

    // Better Approach: Iterate time, build slot if anyone available.

    const finalSlots = [];
    currentSlotUtc = dayStartUtc;

    while (currentSlotUtc < dayEndUtc) {
      const timeLabel = formatSlotTime(currentSlotUtc, timezone);
      if (aggregatedSlots[timeLabel]) {
        finalSlots.push({
          time: timeLabel,
          totalSlots: aggregatedSlots[timeLabel].availableDoctors.length,
          availableDoctors: aggregatedSlots[timeLabel].availableDoctors,

          // Also include raw UTC for booking precision if needed, but frontend prompts suggest time string
          // But for booking we need exact ISO. The frontend sends date + time? 
          // The prompt says "When user clicks on a slot...". 
          // We should probably return the ISO string for the start time too to be precise.
          slotStartUtc: currentSlotUtc.toISOString()
        });
      }
      currentSlotUtc = addMinutes(currentSlotUtc, SLOT_DURATION_MINUTES);
    }

    logger.info(`Generated ${finalSlots.length} slots`);
    return finalSlots;
  } catch (error: any) {
    logger.error("Slot calculation failed", {
      message: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

export default {
  getAvailableSlots,
};

