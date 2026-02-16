import prisma from "../utils/prisma";
import bcrypt from "bcrypt";

async function main() {
    const email = "admin_adarsh@example.com";
    const password = "password123";

    // 1. Find Adarsh Hospital
    const hospital = await prisma.hospital.findFirst({
        where: { name: "Adarsh Hospital" },
    });

    if (!hospital) {
        console.error("Adarsh Hospital not found. Please run seed-adarsh.ts first.");
        process.exit(1);
    }

    // 2. Create or Update User
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.upsert({
        where: { email },
        update: {
            password: hashedPassword,
            role: "admin",
            hospitalId: hospital.id,
            name: "Adarsh Admin"
        },
        create: {
            email,
            password: hashedPassword,
            name: "Adarsh Admin",
            role: "admin",
            hospitalId: hospital.id,
        },
    });

    console.log(`Created Hospital Admin: ${user.email} for ${hospital.name}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
