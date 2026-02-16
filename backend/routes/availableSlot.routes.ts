import express, { Request, Response } from 'express';
import Joi from 'joi';
import slotService from '../services/slot.service';
import logger from '../utils/logger';

const router = express.Router();

const slotSchema = Joi.object({
    date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(), // YYYY-MM-DD
    timezone: Joi.string().required()
});

router.post('/', async (req: Request, res: Response) => {
    try {
        const { value, error } = slotSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { date, timezone } = value;
        console.log(date);
       
        const slots = await slotService.getAvailableSlots(date, timezone);

        res.json(slots);
    } catch (err) {
        logger.error('Error fetching available slots', err);
        res.status(500).json({ error: 'Failed to fetch slots' });
    }
});

export default router;
