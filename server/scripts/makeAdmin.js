// Usage (from the server folder):  node scripts/makeAdmin.js user@example.com
// Promotes an existing account to the "admin" role. Run it once to create your first admin.
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const run = async () => {
    const email = (process.argv[2] || "").trim().toLowerCase();

    if (!email) {
        console.log("Usage: node scripts/makeAdmin.js user@example.com");
        process.exit(1);
    }

    await connectDB();

    const user = await User.findOneAndUpdate(
        { email },
        { role: "admin" },
        { new: true }
    );

    if (!user) {
        console.log(`No user found with email ${email}. Register that account first.`);
        await mongoose.disconnect();
        process.exit(1);
    }

    console.log(`${user.name} (${user.email}) is now an admin.`);
    await mongoose.disconnect();
    process.exit(0);
};

run().catch((error) => {
    console.error("Failed:", error.message);
    process.exit(1);
});