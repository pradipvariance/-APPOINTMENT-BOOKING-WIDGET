
import prisma from "../utils/prisma";

async function main() {
    console.log("Seeding Adarsh Hospital doctors...");

    // 1. Find Adarsh Hospital
    const hospital = await prisma.hospital.findFirst({
        where: { name: "Adarsh Hospital" },
    });

    if (!hospital) {
        console.error("Adarsh Hospital not found! Please create it first.");
        process.exit(1);
    }

    // Ensure timezone is Asia/Dhaka
    if (hospital.timezone !== "Asia/Dhaka") {
        console.log(`Updating hospital timezone from ${hospital.timezone} to Asia/Dhaka`);
        await prisma.hospital.update({
            where: { id: hospital.id },
            data: { timezone: "Asia/Dhaka" }
        });
    }

    console.log(`Found hospital: ${hospital.name} (${hospital.id})`);

    // 2. Define Doctors
    const doctorsData = [
        { name: "Dr. Aravind (Cardiology)" },
        { name: "Dr. Priya (Dermatology)" },
        { name: "Dr. Rohan (Pediatrics)" },
        { name: "Dr. Sneha (Gynecology)" },
        { name: "Dr. Vikram (Orthopedics)" },
    ];

    // 3. Create Doctors & Schedules
    for (const docData of doctorsData) {
        // Check if doctor already exists to avoid duplicates if run multiple times
        const existingDoctor = await prisma.doctor.findFirst({
            where: {
                name: docData.name,
                hospitalId: hospital.id
            }
        });

        let doctor;
        if (existingDoctor) {
            console.log(`Doctor ${docData.name} already exists.`);
            doctor = existingDoctor;
        } else {
            doctor = await prisma.doctor.create({
                data: {
                    name: docData.name,
                    hospitalId: hospital.id,
                    isActive: true,
                },
            });
            console.log(`Created doctor: ${doctor.name} (${doctor.id})`);
        }

        // Check if schedules exist
        const scheduleCount = await prisma.doctorSchedule.count({
            where: { doctorId: doctor.id }
        });

        if (scheduleCount === 0) {
            // Create Schedule (Mon-Fri, 09:00 - 17:00)
            const startTime = new Date("1970-01-01T09:00:00Z");
            const endTime = new Date("1970-01-01T17:00:00Z");

            const schedules = [];
            // Mon(1) to Fri(5)
            for (let day = 1; day <= 5; day++) {
                schedules.push({
                    doctorId: doctor.id,
                    dayOfWeek: day,
                    startTime: startTime,
                    endTime: endTime,
                });
            }

            await prisma.doctorSchedule.createMany({
                data: schedules
            });

            console.log(`  - Created schedules for ${doctor.name}`);
        } else {
            console.log(`  - Schedules already exist for ${doctor.name}`);
        }
    }

    // 4. Create Test Appointment (9:00 AM Dhaka)
    // 9:00 AM Dhaka is 03:00 AM UTC
    const testDoctor = await prisma.doctor.findFirst({
        where: {
            name: "Dr. Aravind (Cardiology)",
            hospitalId: hospital.id
        }
    });

    if (testDoctor) {
        const appointmentStart = new Date("2026-02-13T03:00:00Z"); // 03:00 UTC = 09:00 Dhaka
        const appointmentEnd = new Date("2026-02-13T03:30:00Z");

        // Check if appointment exists
        const existingAppt = await prisma.appointment.findFirst({
            where: {
                doctorId: testDoctor.id,
                appointmentStart: appointmentStart
            }
        });

        if (!existingAppt) {
            await prisma.appointment.create({
                data: {
                    doctorId: testDoctor.id,
                    hospitalId: hospital.id,
                    appointmentStart: appointmentStart,
                    appointmentEnd: appointmentEnd,
                    status: "BOOKED",
                    patientName: "Test Patient",
                    patientEmail: "test@example.com",
                    patientPhone: "1234567890"
                }
            });
            console.log("Created test appointment for Dr. Aravind at 09:00 Dhaka (03:00 UTC)");
        } else {
            console.log("Test appointment already exists.");
        }
    }

    console.log("Seeding completed successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
