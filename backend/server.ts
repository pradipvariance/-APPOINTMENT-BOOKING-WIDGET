import "dotenv/config";
import express from "express";
import cors from "cors";

import logger from "./utils/logger";

import path from "path";
import apiRoutes from "./routes/availableSlot.routes";
import appointmentRoutes from "./routes/appointment.routes";
import authRoutes from "./routes/auth.routes";
import adminRoutes from "./routes/admin.routes";
import doctorRoutes from "./routes/doctor.routes";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
    console.log("/health------------")
});

app.use("/availableSlot", apiRoutes);
app.use("/appointment", appointmentRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/doctor", doctorRoutes);

app.use(express.static(path.join(__dirname, "../widget-dist")));

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    logger.error(err.stack);
    res
        .status(500)
        .json({ error: "Internal Server Error", message: err.message });
});

// Start server
const startServer = async () => {
    try {

        app.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });
    } catch (error) {
        logger.error("Failed to start server", error);
        process.exit(1);
    }
};

startServer();
