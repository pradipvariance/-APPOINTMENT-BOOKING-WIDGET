
import prisma from "../utils/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey"; // In prod, use .env

const register = async (name: string, email: string, password: string) => {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
        },
    });

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
        expiresIn: "7d",
    });

    return { user: { id: user.id, name: user.name, email: user.email }, token };
};

const login = async (email: string, password: string) => {
    console.log(`[Login Debug] Attempting login for: ${email}`);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        console.log(`[Login Debug] User not found for: ${email}`);
        throw new Error("Invalid credentials");
    }

    console.log(`[Login Debug] User found. ID: ${user.id}, Role: ${user.role}, Hash: ${user.password.substring(0, 10)}...`);
    const isMatch = await bcrypt.compare(password, user.password);
    console.log(`[Login Debug] Password match result: ${isMatch}`);

    if (!isMatch) {
        throw new Error("Invalid credentials");
    }

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
        expiresIn: "7d",
    });

    return { user: { id: user.id, name: user.name, email: user.email }, token };
};

const me = async (userId: string) => {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;
    return { id: user.id, name: user.name, email: user.email };
};

export default {
    register,
    login,
    me,
};
