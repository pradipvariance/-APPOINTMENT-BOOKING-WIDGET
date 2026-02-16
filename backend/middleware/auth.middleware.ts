import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        res.status(401).json({ message: "Access denied. No token provided." });
        return;
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        // @ts-ignore
        req.user = decoded;
        next();
    } catch (error) {
        res.status(403).json({ message: "Invalid or expired token" });
    }
};

export const optionalAuthenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        next();
        return;
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        // @ts-ignore
        req.user = decoded;
        next();
    } catch (error) {
        // If token is invalid, we process as guest? Or fail?
        // Usually optional auth means "if token provided, it MUST be valid, otherwise ignore check"
        // But if token is invalid (expired), it's better to warn or just ignore?
        // Let's ignore and treat as guest to avoid blocking legitimate user who might have stale token but wants to book as guest?
        // OR better: if provided, must be valid.
        // Let's assume: ignore error and treat as guest for robustness, or valid token required if header present.
        // Standard practice: if header present, it should be valid.
        // But for "Booking", maybe user doesn't care if they are logged out.
        // Let's just log and continue as guest.
        console.warn("Optional auth token invalid:", error);
        next();
    }
};
