
import axios from "axios";

const BASE_URL = "http://localhost:3000";

async function main() {
    console.log("--- Verifying Stats API ---");

    // 1. Hospital Admin Stats
    console.log("\n1. Checking Hospital Admin Stats (Adarsh Hospital)...");
    let token;
    try {
        console.log("Logging in...");
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: "admin_adarsh@example.com",
            password: "password123",
        });
        token = loginRes.data.token;
        console.log("Login successful.");
    } catch (err: any) {
        console.error("Login failed (Full Error):", err);
        return;
    }

    try {
        console.log("Fetching stats...");
        const statsRes = await axios.get(`${BASE_URL}/admin/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log("Hospital Admin Stats:", statsRes.data);
    } catch (err: any) {
        console.error("Failed to check Hospital Admin stats:", err.message);
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", err.response.data);
        }
    }

    // 2. Verify My Hospital Fetch
    console.log("\n2. Checking My Hospital Fetch...");
    try {
        const userRes = await axios.get(`${BASE_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const hospitalId = userRes.data.hospitalId;
        console.log("Fetching details for Hospital ID:", hospitalId);

        const hospitalRes = await axios.get(`${BASE_URL}/admin/hospitals/${hospitalId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Hospital Details:", hospitalRes.data);
    } catch (err: any) {
        console.error("Failed to fetch My Hospital details:", err.message);
        if (err.response) console.error("Data:", err.response.data);
    }

    // 3. Check Users List (Super Admin)
    console.log("\n3. Checking Users List (Super Admin)...");
    try {
        const usersRes = await axios.get(`${BASE_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const users = usersRes.data;
        console.log(`Fetched ${users.length} users.`);
        if (users.length > 0) {
            console.log("Sample User:", users[0]);
            const adminUser = users.find((u: any) => u.role === 'admin' && u.hospitalId);
            if (adminUser) {
                console.log("Found Hospital Admin:", adminUser.name);
            } else {
                console.log("No Hospital Admin found in list (might be none created yet).");
            }
        }
    } catch (err: any) {
        console.error("Failed to fetch users:", err.message);
    }
    // 4. Verify Hospital Suspension (Requires Super Admin)
    console.log("\n4. Verifying Hospital Suspension...");
    try {
        // Create/Ensure Super Admin exists (for testing purposes)
        // In a real scenario, we'd have a seed. Here we assume we can login if exists, or we might fail.
        // Let's rely on a known Super Admin or skip if we can't login.
        // ideally we should have seeded one. user: admin@example.com, pass: password123?

        // Let's Try to login as a Super Admin (assuming one exists or we just seeded it manually before)
        // If this fails, we can't verify this part automatically without seeding.
        // For this environment, I'll assume we need to seed it or it exists. 
        // I'll skip the *creation* to keep the script simple and just try to login.
        // NOTE: If this fails, you might need to create a super admin manually or via seed.

        console.log("Logging in as Super Admin (admin@example.com)...");
        let superToken;
        try {
            const res = await axios.post(`${BASE_URL}/auth/login`, {
                email: "admin@example.com",
                password: "password123"
            });
            superToken = res.data.token;
            console.log("Super Admin Login successful.");
        } catch (e) {
            console.log("Super Admin login failed (User might not exist). Skipping suspension test.");
            console.log("\n--- Verification Complete ---");
            return;
        }

        const adarshHospitalId = "30344dca-4649-4d04-b354-a962347916b7"; // Hardcoded Adarsh ID

        // A. Suspend
        console.log("Suspending Adarsh Hospital...");
        await axios.patch(`${BASE_URL}/admin/hospitals/${adarshHospitalId}/status`, { isActive: false }, {
            headers: { Authorization: `Bearer ${superToken}` }
        });
        console.log("Hospital suspended.");

        // B. Check Status via Hospital Admin (Should be updated)
        const checkRes = await axios.get(`${BASE_URL}/admin/hospitals/${adarshHospitalId}`, {
            headers: { Authorization: `Bearer ${token}` } // Hospital Admin can still *view* their own config? 
            // Actually, getHospitalById doesn't check isActive, only ID match.
        });
        console.log("Hospital Active Status:", checkRes.data.isActive);

        if (checkRes.data.isActive === false) {
            console.log("SUCCESS: Hospital is marked inactive.");
        } else {
            console.error("FAILURE: Hospital is still active.");
        }

        // C. Re-activate (Cleanup)
        console.log("Re-activating Adarsh Hospital...");
        await axios.patch(`${BASE_URL}/admin/hospitals/${adarshHospitalId}/status`, { isActive: true }, {
            headers: { Authorization: `Bearer ${superToken}` }
        });
        console.log("Hospital re-activated.");

    } catch (err: any) {
        console.error("Failed to verify suspension:", err.response?.data || err.message);
    }

    console.log("\n--- Verification Complete ---");
}

main();
