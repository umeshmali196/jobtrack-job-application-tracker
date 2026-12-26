// Creates demo accounts and sample applications so the app (and the README screenshots)
// can be reproduced on any machine with one command.
//
// This script is invoked by the root screenshot command with an ephemeral password.
//
// Only accounts whose e-mail ends with @jobtrack.demo are ever touched.
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Application = require("../models/Application");

const DEMO_DOMAIN = "@jobtrack.demo";
const RESET_ONLY = process.argv.includes("--reset");

const fail = (message) => {
    console.error(message);
    process.exit(1);
};

const password = process.env.DEMO_PASSWORD || "";
const databaseName = (() => {
    try {
        return new URL(process.env.MONGODB_URI || "").pathname.replace(/^\//, "").split("/")[0];
    } catch {
        return "";
    }
})();

if (!databaseName.endsWith("_demo")) {
    fail("Refusing to seed: MONGODB_URI must select a database whose name ends in _demo.");
}

if (!RESET_ONLY) {
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        fail(
            "DEMO_PASSWORD must be at least 8 characters and include a letter and a number."
        );
    }
}

// ----- demo content -----
const ACCOUNTS = [
    { key: "admin", name: "Admin", email: `demo.admin${DEMO_DOMAIN}`, role: "admin" },
    { key: "user", name: "Umesh Mahajan", email: `demo.user${DEMO_DOMAIN}`, role: "user" },
    { key: "aarav", name: "Aarav Sharma", email: `aarav.sharma${DEMO_DOMAIN}`, role: "user" },
    { key: "diya", name: "Diya Patel", email: `diya.patel${DEMO_DOMAIN}`, role: "user" },
    { key: "kabir", name: "Kabir Singh", email: `kabir.singh${DEMO_DOMAIN}`, role: "user" }
];

// [company, jobTitle, location, jobType, salary, status, monthsAgo, dayOfMonth]
const DEMO_USER_APPLICATIONS = [
    ["Infosys", "Systems Engineer", "Pune, Maharashtra", "Full-time", "3.6 LPA", "Applied", 0, 18],
    ["Tata Consultancy Services", "Software Developer", "Mumbai, Maharashtra", "Full-time", "4 LPA", "Shortlisted", 0, 9],
    ["Persistent Systems", "Python Developer", "Pune, Maharashtra", "Full-time", "6 LPA", "Interview", 0, 4],
    ["Wipro", "React Developer Intern", "Bengaluru, Karnataka", "Internship", "15k / month", "Applied", 1, 26],
    ["Capgemini", "Java Developer", "Hyderabad, Telangana", "Full-time", "4.5 LPA", "Rejected", 1, 15],
    ["Zensar", "Backend Engineer", "Pune, Maharashtra", "Full-time", "5 LPA", "Interview", 1, 8],
    ["Cognizant", "Programmer Analyst", "Chennai, Tamil Nadu", "Full-time", "4 LPA", "Offered", 2, 22],
    ["Accenture", "Associate Software Engineer", "Pune, Maharashtra", "Full-time", "4.6 LPA", "Shortlisted", 2, 11],
    ["Siemens", "Software Engineer - AI", "Pune, Maharashtra", "Full-time", "8 LPA", "Applied", 3, 20],
    ["IBM", "Software Engineer Intern", "Bengaluru, Karnataka", "Internship", "20k / month", "Rejected", 3, 6],
    ["Deloitte", "Data Analyst", "Mumbai, Maharashtra", "Contract", "5.5 LPA", "Applied", 4, 25],
    ["Bajaj Finance", "Trainee Technology", "Pune, Maharashtra", "Full-time", "5 LPA", "Shortlisted", 4, 12],
    ["Kaleris", "Engineering Intern", "Chennai, Tamil Nadu", "Internship", "12k / month", "Rejected", 5, 19],
    ["Monsoonfish", "Full Stack Intern", "Pune, Maharashtra", "Part-time", "10k / month", "Interview", 5, 7]
];

const OTHER_USERS_APPLICATIONS = {
    aarav: [
        ["Google", "Software Engineer", "Bengaluru, Karnataka", "Full-time", "", "Applied", 0, 12],
        ["Microsoft", "SDE Intern", "Hyderabad, Telangana", "Internship", "", "Interview", 1, 14],
        ["Amazon", "Support Engineer", "Chennai, Tamil Nadu", "Full-time", "", "Rejected", 2, 5]
    ],
    diya: [
        ["Flipkart", "Backend Developer", "Bengaluru, Karnataka", "Full-time", "", "Shortlisted", 0, 10],
        ["Swiggy", "Data Analyst", "Bengaluru, Karnataka", "Full-time", "", "Offered", 2, 17]
    ],
    kabir: [
        ["Zoho", "Member Technical Staff", "Chennai, Tamil Nadu", "Full-time", "", "Applied", 1, 3]
    ]
};

const toDate = (monthsAgo, day) => new Date(2026, 11, 18 + (day % 3), 10, 0, 0);

const buildApplication = (userId, row) => {
    const [company, jobTitle, location, jobType, salary, status, monthsAgo, day] = row;
    const date = toDate(monthsAgo, day);
    return {
        user: userId,
        company,
        jobTitle,
        location,
        jobType,
        salary,
        jobLink: `https://example.com/careers/${company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        appliedDate: date,
        status,
        notes: "",
        createdAt: date,
        updatedAt: date
    };
};

const removeExistingDemoData = async () => {
    const existing = await User.find({ email: { $regex: `${DEMO_DOMAIN.replace(".", "\\.")}$` } }).select("_id");
    const ids = existing.map((u) => u._id);

    if (ids.length === 0) return { users: 0, applications: 0 };

    const apps = await Application.deleteMany({ user: { $in: ids } });
    const users = await User.deleteMany({ _id: { $in: ids } });
    return { users: users.deletedCount, applications: apps.deletedCount };
};

const run = async () => {
    await connectDB();

    const removed = await removeExistingDemoData();
    console.log(`Removed old demo data: ${removed.users} users, ${removed.applications} applications.`);

    if (RESET_ONLY) {
        console.log("Demo data removed.");
        return;
    }

    const hashed = await bcrypt.hash(password, 12);
    const created = {};

    for (const account of ACCOUNTS) {
        created[account.key] = await User.create({
            name: account.name,
            email: account.email,
            password: hashed,
            role: account.role
        });
    }

    const joined = { "demo.admin": 18, "demo.user": 18, "aarav.sharma": 19, "diya.patel": 19, "kabir.singh": 20 };
    for (const [name, day] of Object.entries(joined)) {
        const date = new Date(2026, 11, day, 10, 0, 0);
        await User.collection.updateOne(
            { email: name + DEMO_DOMAIN },
            { $set: { createdAt: date, updatedAt: date } }
        );
    }

    const rows = [];
    DEMO_USER_APPLICATIONS.forEach((r) => rows.push(buildApplication(created.user._id, r)));
    Object.entries(OTHER_USERS_APPLICATIONS).forEach(([key, list]) => {
        list.forEach((r) => rows.push(buildApplication(created[key]._id, r)));
    });

    await Application.create(rows);

    console.log(`Created ${ACCOUNTS.length} demo users and ${rows.length} applications.`);
    console.log("\nDemo accounts created:");
    console.log(`  Admin: demo.admin${DEMO_DOMAIN}`);
    console.log(`  User : demo.user${DEMO_DOMAIN}`);
    console.log('\nRemove them any time with:  npm run seed:demo -- --reset');
};

run()
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch(async (error) => {
        console.error("Seeding failed:", error.message);
        try { await mongoose.disconnect(); } catch { /* ignore */ }
        process.exit(1);
    });
