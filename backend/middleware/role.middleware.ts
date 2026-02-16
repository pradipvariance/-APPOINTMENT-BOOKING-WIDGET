import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
        role: string;
        hospitalId?: string;
    };
}

export const verifyRole = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const authReq = req as AuthRequest;

        if (!authReq.user) {
            return res.status(401).json({ message: "Unauthorized. User not authenticated." });
        }

        if (!allowedRoles.includes(authReq.user.role)) {
            return res.status(403).json({ message: "Forbidden. Insufficient permissions." });
        }

        next();
    };
};
