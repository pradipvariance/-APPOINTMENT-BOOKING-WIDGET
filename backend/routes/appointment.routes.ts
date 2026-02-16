import express, { Request, Response } from 'express';
import Joi from 'joi';
import appointmentService from '../services/appointment.service';
import logger from '../utils/logger';
import { authenticateToken, optionalAuthenticateToken } from '../middleware/auth.middleware';
import { verifyRole } from '../middleware/role.middleware';

const router = express.Router();

const appointmentSchema = Joi.object({
    doctorId: Joi.string().uuid().required(),
    hospitalId: Joi.string().uuid().required(),
    appointmentStart: Joi.string().isoDate().required(),
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required() // E.164-ish or simple
});

const updateSchema = Joi.object({
    name: Joi.string(),
    email: Joi.string().email(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/), // E.164-ish or simple
    appointmentStart: Joi.string().isoDate() // For rescheduling
});

// Public: Booking is open to everyone (optional auth for tracking)
router.post('/', optionalAuthenticateToken, async (req: Request, res: Response) => {
    try {
        const { value, error } = appointmentSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        // @ts-ignore
        const userId = req.user?.userId;

        const appointment = await appointmentService.bookAppointment({
            ...value,
            userId
        });
        res.status(201).json(appointment);
    } catch (err: any) {
        logger.error('Error booking appointment', err);
        // Distinguish between validation (availability) and server error
        if (err.message.includes('already booked')) {
            return res.status(409).json({ error: err.message });
        }
        res.status(500).json({ error: 'Failed to book appointment' });
    }
});

// Public: Viewing appointments for a slot (used by the widget panel)
router.get('/', async (req: Request, res: Response) => {
    try {
        const start = req.query.start as string;
        const end = req.query.end as string;

        if (!start || !end) {
            return res.status(400).json({ error: 'Start and end time required' });
        }

        const appointments = await appointmentService.getAppointments(start, end);
        res.json(appointments);
    } catch (err) {
        logger.error('Error fetching appointments', err);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

router.get('/my-appointments', authenticateToken, async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.user?.userId;
        const appointments = await appointmentService.getMyAppointments(userId);
        res.json(appointments);
    } catch (err) {
        logger.error('Error fetching my appointments', err);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

router.put('/:id', authenticateToken, async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;

        // @ts-ignore
        const userId = req.user?.userId;

        const { value, error } = updateSchema.validate(req.body);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const appointment = await appointmentService.updateAppointment(id, userId, value);
        res.json(appointment);
    } catch (err: any) {
        logger.error('Error updating appointment', err);
        if (err.message.includes('Unauthorized')) {
            return res.status(403).json({ error: err.message });
        }
        res.status(500).json({ error: 'Failed to update appointment' });
    }
});

router.delete('/:id', authenticateToken, async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;

        // @ts-ignore
        const userId = req.user?.userId;

        await appointmentService.cancelAppointment(id, userId);
        res.status(204).send();
    } catch (err: any) {
        logger.error('Error cancelling appointment', err);
        if (err.message.includes('Unauthorized')) {
            return res.status(403).json({ error: err.message });
        }
        res.status(500).json({ error: 'Failed to cancel appointment' });
    }
});

export default router;
