
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { verifyRole } from "../middleware/role.middleware";
import appointmentService from "../services/appointment.service";
import prisma from "../utils/prisma";
import logger from "../utils/logger";

const router = Router();

// Ping
router.get("/ping", (req, res) => res.send("pong"));

// Get Doctor Profile
router.get("/profile", authenticateToken, verifyRole(["doctor"]), async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user?.userId;

        const doctor = await prisma.doctor.findUnique({
            where: { userId },
            include: {
                hospital: true,
                schedules: true
            }
        });

        if (!doctor) {
            return res.status(404).json({ error: "Doctor profile not found" });
        }

        res.json(doctor);
    } catch (err) {
        logger.error("Error fetching doctor profile", err);
        res.status(500).json({ error: "Failed to fetch profile" });
    }
});

// Get Doctor Appointments
router.get("/appointments", authenticateToken, verifyRole(["doctor"]), async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user?.userId;

        const doctor = await prisma.doctor.findUnique({
            where: { userId }
        });

        if (!doctor) {
            return res.status(404).json({ error: "Doctor profile not found" });
        }

        const appointments = await appointmentService.getDoctorAppointments(doctor.id);
        res.json(appointments);
    } catch (err) {
        logger.error("Error fetching doctor appointments", err);
        res.status(500).json({ error: "Failed to fetch appointments" });
    }
});

// Delete Appointment
router.delete("/appointments/:id", authenticateToken, verifyRole(["doctor"]), async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user?.userId;
        const appointmentId = String(req.params.id);

        const doctor = await prisma.doctor.findUnique({
            where: { userId }
        });

        if (!doctor) {
            return res.status(404).json({ error: "Doctor profile not found" });
        }

        await appointmentService.deleteAppointment(appointmentId, doctor.id);
        res.json({ message: "Appointment deleted successfully" });
    } catch (err) {
        logger.error("Error deleting appointment", err);
        res.status(500).json({ error: "Failed to delete appointment" });
    }
});

export default router;
