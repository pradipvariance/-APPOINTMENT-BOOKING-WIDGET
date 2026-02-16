import prisma from "../utils/prisma";
import logger from "../utils/logger";
import { addMinutes } from "date-fns";

/**
 * Book an appointment
 */
const bookAppointment = async (data: {
  doctorId: string;
  hospitalId: string;
  appointmentStart: string; // ISO string
  name: string;
  email: string;
  phone: string;
  userId?: string;
}) => {
  const { doctorId, hospitalId, appointmentStart, name, email, phone, userId } = data;

  // Assuming 30 min duration for now
  const startTime = new Date(appointmentStart);
  const endTime = addMinutes(startTime, 30);

  // 1. Check strict availability again (Race condition check)
  const existing = await prisma.appointment.findFirst({
    where: {
      doctorId,
      status: { not: "CANCELLED" },
      appointmentStart: { lt: endTime },
      appointmentEnd: { gt: startTime },
    },
  });

  if (existing) {
    throw new Error("Slot already booked. Please choose another time.");
  }

  // 2. Create Appointment
  const appointment = await prisma.appointment.create({
    data: {
      doctorId,
      hospitalId,
      appointmentStart: startTime,
      appointmentEnd: endTime,
      status: "BOOKED",
      patientName: name,
      patientEmail: email,
      patientPhone: phone,
      userId: userId || null,
    },
  });

  return appointment;
};

/**
 * Get appointments by time range
 */
const getAppointments = async (start: string, end: string) => {
  const startTime = new Date(start);
  const endTime = new Date(end);

  const appointments = await prisma.appointment.findMany({
    where: {
      appointmentStart: { gte: startTime },
      appointmentEnd: { lte: endTime },
      status: { not: "CANCELLED" },
    },
    orderBy: {
      appointmentStart: "asc",
    },
  });

  return appointments;
};

/**
 * Get appointments for a specific user
 */
const getMyAppointments = async (userId: string) => {
  const appointments = await prisma.appointment.findMany({
    where: {
      userId: userId,
      status: { not: "CANCELLED" }
    },
    include: {
      doctor: {
        select: { name: true }
      },
      hospital: {
        select: { name: true, timezone: true }
      }
    },
    orderBy: {
      appointmentStart: "desc"
    }
  });

  return appointments;
};

/**
 * Update appointment details
 */
/**
 * Update appointment details (including rescheduling)
 */
const updateAppointment = async (
  id: string,
  userId: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    appointmentStart?: string;
  },
) => {
  const appointment = await prisma.appointment.findUnique({ where: { id } });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  if (appointment.userId !== userId) {
    throw new Error("Unauthorized: You can only modify your own appointments");
  }

  const updateData: any = {
    patientName: data.name,
    patientEmail: data.email,
    patientPhone: data.phone,
  };

  // Handle rescheduling
  if (data.appointmentStart) {
    const startTime = new Date(data.appointmentStart);
    const endTime = addMinutes(startTime, 30); // Assuming 30 min slots

    // Check availability for new slot
    const conflicting = await prisma.appointment.findFirst({
      where: {
        doctorId: appointment.doctorId,
        status: { not: "CANCELLED" },
        appointmentStart: { lt: endTime },
        appointmentEnd: { gt: startTime },
        id: { not: id }, // Exclude current appointment
      },
    });

    if (conflicting) {
      throw new Error("Slot already booked. Please choose another time.");
    }

    updateData.appointmentStart = startTime;
    updateData.appointmentEnd = endTime;
  }

  const updatedAppointment = await prisma.appointment.update({
    where: { id },
    data: updateData,
  });

  return updatedAppointment;
};

/**
 * Cancel an appointment
 */
const cancelAppointment = async (id: string, userId: string) => {
  const appointment = await prisma.appointment.findUnique({ where: { id } });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  if (appointment.userId !== userId) {
    throw new Error("Unauthorized: You can only cancel your own appointments");
  }

  const canceledAppointment = await prisma.appointment.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  return canceledAppointment;
};

/**
 * Get appointments for a specific doctor
 */
const getDoctorAppointments = async (doctorId: string) => {
  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: doctorId,
      status: { not: "CANCELLED" }
    },
    include: {
      user: {
        select: { name: true, email: true }
      },
      hospital: {
        select: { name: true, timezone: true }
      }
    },
    orderBy: {
      appointmentStart: "asc"
    }
  });

  return appointments;
};

/**
 * Delete an appointment (Doctor only)
 */
const deleteAppointment = async (appointmentId: string, doctorId: string) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId }
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  if (appointment.doctorId !== doctorId) {
    throw new Error("Unauthorized: You can only delete appointments assigned to you");
  }

  await prisma.appointment.delete({
    where: { id: appointmentId }
  });

  return { message: "Appointment deleted successfully" };
};

export default {
  bookAppointment,
  getAppointments,
  getMyAppointments,
  getDoctorAppointments,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
};
