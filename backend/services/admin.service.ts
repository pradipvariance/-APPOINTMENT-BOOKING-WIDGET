import prisma from "../utils/prisma";

type AppointmentFilter = {
    doctorId?: string;
    userName?: string;
    patientEmail?: string;
    date?: string;
    page?: number;
    limit?: number;
    hospitalId?: string;
};

const getAdminAppointments = async (filters: AppointmentFilter) => {
    const { doctorId, userName, page = 1, limit = 10, hospitalId } = filters;
    const skip = (page - 1) * limit;

    // Build the where clause
    const where: any = { status: { not: "CANCELLED" } };

    if (hospitalId) {
        where.hospitalId = hospitalId;
    }

    if (doctorId) {
        where.doctorId = doctorId;
    }

    if (userName) {
        where.patientName = {
            contains: userName,
            mode: "insensitive",
        };
    }

    if (filters.patientEmail) {
        where.patientEmail = {
            contains: filters.patientEmail,
            mode: "insensitive",
        };
    }

    if (filters.date) {
        // Assuming date string "YYYY-MM-DD"
        const startOfDay = new Date(filters.date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(filters.date);
        endOfDay.setHours(23, 59, 59, 999);

        where.appointmentStart = {
            gte: startOfDay,
            lte: endOfDay
        };
    }

    // Fetch data
    const [appointments, total] = await Promise.all([
        prisma.appointment.findMany({
            where,
            include: {
                doctor: {
                    select: { name: true },
                },
                hospital: {
                    select: { name: true, timezone: true }
                }
            },
            orderBy: {
                appointmentStart: "desc", // Default sort: latest first
            },
            skip,
            take: limit,
        }),
        prisma.appointment.count({ where }),
    ]);

    return {
        data: appointments,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

const getAllDoctors = async (hospitalId?: string) => {
    const where: any = { isActive: true };
    if (hospitalId) {
        where.hospitalId = hospitalId;
    }
    return await prisma.doctor.findMany({
        where,
        include: {
            hospital: {
                select: { name: true }
            }
        }
    });
}

const getAllHospitals = async (hospitalId?: string) => {
    const where: any = {};
    if (hospitalId) {
        where.id = hospitalId;
    }
    return await prisma.hospital.findMany({
        where,
        select: {
            id: true,
            name: true,
            timezone: true,
            isActive: true,
            createdAt: true
        },
        orderBy: { name: 'asc' }
    });
};

const getHospitalById = async (id: string, requestingUserHospitalId?: string) => {
    if (requestingUserHospitalId && requestingUserHospitalId !== id) {
        throw new Error("Unauthorized: Cannot access another hospital's data");
    }

    const hospital = await prisma.hospital.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            timezone: true,
            isActive: true,
            createdAt: true
        }
    });

    if (!hospital) throw new Error("Hospital not found");
    return hospital;
};

const getAllUsers = async (requestingUserHospitalId?: string) => {
    if (requestingUserHospitalId) {
        // Hospital admin should not see global users
        return [];
    }
    return await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            hospitalId: true,
            createdAt: true
        },
        orderBy: { name: 'asc' }
    });
};

const createHospital = async (data: { name: string; timezone: string }, requestingUserHospitalId?: string) => {
    if (requestingUserHospitalId) {
        throw new Error("Unauthorized: Only Super Admin can create hospitals");
    }
    return await prisma.hospital.create({
        data: {
            name: data.name,
            timezone: data.timezone
        }
    });
};

const deleteHospital = async (id: string, requestingUserHospitalId?: string) => {
    if (requestingUserHospitalId) {
        throw new Error("Unauthorized: Only Super Admin can delete hospitals");
    }
    // Transaction to ensure data integrity
    return await prisma.$transaction(async (tx) => {
        // 1. Delete all appointments associated with this hospital
        await tx.appointment.deleteMany({
            where: { hospitalId: id }
        });

        // 2. Delete the hospital
        return await tx.hospital.delete({
            where: { id }
        });
    });
};

const createDoctor = async (data: {
    name: string;
    hospitalId: string;
    schedules: { dayOfWeek: number; startTime: string; endTime: string; startDate?: string; endDate?: string }[];
}, requestingUserHospitalId?: string) => {
    if (requestingUserHospitalId && requestingUserHospitalId !== data.hospitalId) {
        throw new Error("Unauthorized: Cannot create doctor for another hospital");
    }
    return await prisma.$transaction(async (tx) => {
        const doctor = await tx.doctor.create({
            data: {
                name: data.name,
                hospitalId: data.hospitalId,
            }
        });

        if (data.schedules && data.schedules.length > 0) {
            await tx.doctorSchedule.createMany({
                data: data.schedules.map(s => ({
                    doctorId: doctor.id,
                    dayOfWeek: s.dayOfWeek,
                    startTime: new Date(`1970-01-01T${s.startTime}:00Z`), // Force UTC
                    endTime: new Date(`1970-01-01T${s.endTime}:00Z`),
                    startDate: s.startDate ? new Date(s.startDate) : null,
                    endDate: s.endDate ? new Date(s.endDate) : null
                }))
            });
        }

        return doctor;
    });
};

const deleteDoctor = async (id: string, requestingUserHospitalId?: string) => {
    const doctor = await prisma.doctor.findUnique({ where: { id } });
    if (!doctor) throw new Error("Doctor not found");

    if (requestingUserHospitalId && requestingUserHospitalId !== doctor.hospitalId) {
        throw new Error("Unauthorized: Cannot delete doctor from another hospital");
    }

    return await prisma.$transaction(async (tx) => {
        // 1. Delete all appointments (Past & Future) to allow doctor deletion
        await tx.appointment.deleteMany({
            where: {
                doctorId: id
            }
        });

        // 2. Delete doctor (Cascades to schedules and leaves)
        return await tx.doctor.delete({
            where: { id }
        });
    });
};

const addDoctorLeave = async (data: { doctorId: string; date: string; reason?: string }) => {
    return await prisma.$transaction(async (tx) => {
        // 1. Create Leave Record
        const leaveDate = new Date(data.date);
        const leave = await tx.doctorLeave.create({
            data: {
                doctorId: data.doctorId,
                date: leaveDate,
                reason: data.reason
            }
        });

        // 2. Cancel appointments on that date
        const startOfDay = new Date(data.date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(data.date);
        endOfDay.setHours(23, 59, 59, 999);

        await tx.appointment.updateMany({
            where: {
                doctorId: data.doctorId,
                appointmentStart: {
                    gte: startOfDay,
                    lte: endOfDay
                },
                status: { not: "CANCELLED" }
            },
            data: { status: "CANCELLED" }
        });

        return leave;
    });
};

const toggleUserStatus = async (userId: string, isActive: boolean) => {
    return await prisma.user.update({
        where: { id: userId },
        data: { isActive }
    });
};


const deleteAppointment = async (id: string) => {
    return await prisma.appointment.delete({
        where: { id }
    });
};

const getDashboardStats = async (hospitalId?: string) => {
    const whereDoctor: any = { isActive: true };
    const whereAppointment: any = { status: { not: "CANCELLED" } };
    const whereHospital: any = { isActive: true };

    if (hospitalId) {
        whereDoctor.hospitalId = hospitalId;
        whereAppointment.hospitalId = hospitalId;
        whereHospital.id = hospitalId;
    }

    const [users, doctors, appointments, hospitals] = await Promise.all([
        hospitalId ? 0 : prisma.user.count(),
        prisma.doctor.count({ where: whereDoctor }),
        prisma.appointment.count({ where: whereAppointment }),
        prisma.hospital.count({ where: whereHospital })
    ]);

    return { users, doctors, appointments, hospitals };
};

const toggleHospitalStatus = async (hospitalId: string, isActive: boolean) => {
    return await prisma.hospital.update({
        where: { id: hospitalId },
        data: { isActive }
    });
};

export default {
    getAdminAppointments,
    getAllDoctors,
    getAllHospitals,
    getAllUsers,
    createHospital,
    deleteHospital,
    createDoctor,
    deleteDoctor,
    getHospitalById,
    addDoctorLeave,
    toggleUserStatus,
    deleteAppointment,
    getDashboardStats,
    toggleHospitalStatus
};
