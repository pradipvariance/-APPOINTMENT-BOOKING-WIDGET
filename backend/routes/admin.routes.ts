import express, { Request, Response } from 'express';
import adminService from '../services/admin.service';
import { authenticateToken } from '../middleware/auth.middleware';
import { verifyRole } from '../middleware/role.middleware';
import logger from '../utils/logger';

const router = express.Router();

// Get Appointments (Admin Only)
router.get('/appointments', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        // Parse query params
        const doctorId = req.query.doctorId as string;
        const userName = req.query.userName as string;
        const patientEmail = req.query.patientEmail as string;
        const date = req.query.date as string;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;

        const result = await adminService.getAdminAppointments({
            doctorId,
            userName,
            patientEmail,
            date,
            page,
            limit,
            hospitalId: user.hospitalId
        });

        res.json(result);
    } catch (err) {
        logger.error('Error fetching admin appointments', err);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

// Get Doctors for filter (Admin Only)
router.get('/doctors', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const doctors = await adminService.getAllDoctors(user.hospitalId);
        res.json(doctors);
    } catch (err) {
        logger.error('Error fetching doctors', err);
        res.status(500).json({ error: 'Failed to fetch doctors' });
    }
});

// Get Hospitals (Admin Only)
router.get('/hospitals', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const hospitals = await adminService.getAllHospitals(user.hospitalId);
        res.json(hospitals);
    } catch (err) {
        logger.error('Error fetching hospitals', err);
        res.status(500).json({ error: 'Failed to fetch hospitals' });
    }
});

// Get Single Hospital (Admin Only - Scoped)
router.get('/hospitals/:id', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { id } = req.params;
        const hospital = await adminService.getHospitalById(String(id), user.hospitalId);
        res.json(hospital);
    } catch (err: any) {
        logger.error('Error fetching hospital', err);
        if (err.message.includes("Unauthorized")) {
            res.status(403).json({ error: err.message });
            return;
        }
        if (err.message === "Hospital not found") {
            res.status(404).json({ error: "Hospital not found" });
            return;
        }
        res.status(500).json({ error: 'Failed to fetch hospital' });
    }
});

// Get Users (Admin Only)
router.get('/users', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const users = await adminService.getAllUsers(user.hospitalId);
        res.json(users);
    } catch (err) {
        logger.error('Error fetching users', err);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Create Hospital (Admin Only)
router.post('/hospitals', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { name, timezone } = req.body;
        if (!name || !timezone) {
            res.status(400).json({ error: 'Name and timezone are required' });
            return; // Ensure we return to stop execution
        }
        const newHospital = await adminService.createHospital({ name, timezone }, user.hospitalId);
        res.status(201).json(newHospital);
    } catch (err: any) {
        logger.error('Error creating hospital', err);
        if (err.message.includes("Unauthorized")) {
            res.status(403).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: 'Failed to create hospital' });
    }
});

// Delete Hospital (Admin Only)
router.delete('/hospitals/:id', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { id } = req.params as { id: string };
        await adminService.deleteHospital(id, user.hospitalId);
        res.json({ message: 'Hospital deleted successfully' });
    } catch (err: any) {
        logger.error('Error deleting hospital', err);
        if (err.message.includes("Unauthorized")) {
            res.status(403).json({ error: err.message });
            return;
        }
        // Check if it's a prisma error, e.g., record not found
        res.status(500).json({ error: 'Failed to delete hospital' });
    }
});

// Toggle Hospital Status (Super Admin Only)
router.patch('/hospitals/:id/status', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { id } = req.params;
        const { isActive } = req.body;

        if (user.hospitalId) {
            res.status(403).json({ error: "Unauthorized: Only Super Admin can change hospital status" });
            return;
        }

        const updatedHospital = await adminService.toggleHospitalStatus(id as string, isActive);
        res.json(updatedHospital);
    } catch (err: any) {
        logger.error('Error updating hospital status', err);
        res.status(500).json({ error: 'Failed to update hospital status' });
    }
});

// Create Doctor (Admin Only)
router.post('/doctors', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { name, hospitalId, schedules } = req.body;
        // Basic validation
        if (!name || !hospitalId) {
            res.status(400).json({ error: 'Name and Hospital ID are required' });
            return;
        }
        const doctor = await adminService.createDoctor({ name, hospitalId, schedules }, user.hospitalId);
        res.status(201).json(doctor);
    } catch (err: any) {
        logger.error('Error creating doctor', err);
        if (err.message.includes("Unauthorized")) {
            res.status(403).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: 'Failed to create doctor' });
    }
});

// Delete Doctor (Admin Only)
router.delete('/doctors/:id', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { id } = req.params as { id: string };
        await adminService.deleteDoctor(id, user.hospitalId);
        res.json({ message: 'Doctor deleted successfully' });
    } catch (err: any) {
        logger.error('Error deleting doctor', err);
        if (err.message.includes("Unauthorized")) {
            res.status(403).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: 'Failed to delete doctor' });
    }
});

// Add Doctor Leave (Admin Only)
router.post('/doctors/leave', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const { doctorId, date, reason } = req.body;
        if (!doctorId || !date) {
            res.status(400).json({ error: 'Doctor ID and Date are required' });
            return;
        }
        const leave = await adminService.addDoctorLeave({ doctorId, date, reason });
        res.status(201).json(leave);
    } catch (err) {
        logger.error('Error adding doctor leave', err);
        res.status(500).json({ error: 'Failed to add doctor leave' });
    }
});

// Toggle User Status (Admin Only)
router.patch('/users/:id/status', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { isActive } = req.body;

        if (typeof isActive !== 'boolean') {
            res.status(400).json({ error: 'isActive must be a boolean' });
            return;
        }

        const user = await adminService.toggleUserStatus(id, isActive);
        res.json(user);
    } catch (err) {
        logger.error('Error toggling user status', err);
        res.status(500).json({ error: 'Failed to toggle user status' });
    }
});

// Delete Appointment (Admin Only)
router.delete('/appointments/:id', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        await adminService.deleteAppointment(id);
        res.json({ message: 'Appointment deleted successfully' });
    } catch (err) {
        logger.error('Error deleting appointment', err);
        res.status(500).json({ error: 'Failed to delete appointment' });
    }
});

// Get Dashboard Stats (Admin Only)
router.get('/stats', authenticateToken, verifyRole(["admin"]), async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const stats = await adminService.getDashboardStats(user.hospitalId);
        res.json(stats);
    } catch (err) {
        logger.error('Error fetching dashboard stats', err);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

export default router;
