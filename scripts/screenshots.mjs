// Starts isolated local demo services, seeds a *_demo database, captures the README
// screens, and replaces only the README screenshot marker block. No real database is used.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import net from "node:net";
import puppeteer from "puppeteer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "docs", "screenshots");
const README = path.join(ROOT, "README.md");

const APP_URL = "http://localhost:5173";
const API_URL = "http://localhost:5000";
const PASSWORD = `A1${randomBytes(24).toString("hex")}`;
const USER_EMAIL = "demo.user@jobtrack.demo";
const ADMIN_EMAIL = "demo.admin@jobtrack.demo";

const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1 };
const MOBILE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

// file name, page, who is logged in, theme, element to wait for, extra settle time (chart animations)
const SHOTS = [
    { file: "01-login.png", route: "/login", who: null, theme: "light", wait: ".auth-card" },
    { file: "02-dashboard-light.png", route: "/dashboard", who: "user", theme: "light", wait: ".stat-card", settle: 1800, fullPage: true },
    { file: "03-dashboard-dark.png", route: "/dashboard", who: "user", theme: "dark", wait: ".stat-card", settle: 1800, fullPage: true },
    { file: "04-applications.png", route: "/applications", who: "user", theme: "light", wait: "tbody tr" },
    { file: "05-add-application.png", route: "/applications?new=1", who: "user", theme: "light", wait: ".modal" },
    { file: "06-analytics.png", route: "/analytics", who: "user", theme: "light", wait: ".chart-card", settle: 1800, fullPage: true },
    { file: "07-admin-overview.png", route: "/admin", who: "admin", theme: "light", wait: ".stat-card", settle: 1800, fullPage: true },
    { file: "08-admin-users.png", route: "/admin/users", who: "admin", theme: "light", wait: "tbody tr" },
    { file: "09-mobile.png", route: "/dashboard", who: "user", theme: "light", wait: ".stat-card", viewport: MOBILE, openMenu: true }
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const die = (message) => {
    throw new Error(message);
};

const parseEnv = (filename) => {
    if (!fs.existsSync(filename)) return {};
    return Object.fromEntries(fs.readFileSync(filename, "utf8").split(/\r?\n/).flatMap((line) => {
        const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (!match || line.trimStart().startsWith("#")) return [];
        return [[match[1], match[2].replace(/^(["'])(.*)\1$/, "$2")]];
    }));
};

const demoDatabaseUri = (uri) => {
    try {
        const parsed = new URL(uri);
        const database = parsed.pathname.replace(/^\/+/, "") || "jobtrack";
        const demoDatabase = database.endsWith("_demo") ? database : `${database}_demo`;
        parsed.pathname = `/${demoDatabase}`;
        return parsed.toString();
    } catch {
        die("MONGODB_URI is missing or invalid. Add it to server/.env before capturing screenshots.");
    }
};

const run = (command, args, options = {}) => new Promise((resolve, reject) => {
    const executable = process.platform === "win32" && command === "npm" ? "npm.cmd" : command;
    const child = spawn(executable, args, options);
    let stderr = "";
    child.stderr?.on("data", (chunk) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolve() : reject(new Error(`Command failed (${code}): ${stderr.trim()}`)));
});

const start = (command, args, options = {}) => {
    const executable = process.platform === "win32" && command === "npm" ? "npm.cmd" : command;
    const child = spawn(executable, args, { ...options, stdio: "ignore" });
    child.on("error", () => {});
    return child;
};

async function waitFor(url, label) {
    const deadline = Date.now() + 45_000;
    let lastError = "";
    while (Date.now() < deadline) {
        try {
            const response = await fetch(url);
            if (response.ok) return;
            lastError = `${response.status}`;
        } catch (error) {
            lastError = error.message;
        }
        await sleep(500);
    }
    die(`${label} did not start (${lastError}).`);
}

const assertPortAvailable = (port) => new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", () => reject(new Error(`Port ${port} is already in use; stop that service before running screenshots.`)));
    probe.once("listening", () => probe.close(resolve));
    probe.listen(port, "127.0.0.1");
});

async function login(email) {
    let response;
    try {
        response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password: PASSWORD })
        });
    } catch {
        die(`Could not reach the isolated API at ${API_URL}.`);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.token) {
        die(
            `Login failed for ${email} (${response.status}: ${data.message || "no message"}).\n` +
            "The isolated demo accounts could not be authenticated."
        );
    }
    return { token: data.token, user: data.user };
}

const updateReadmeScreenshots = () => {
    const rows = SHOTS.map(({ file }) => {
        const labels = {
            "01-login.png": "Login", "02-dashboard-light.png": "Dashboard (light)",
            "03-dashboard-dark.png": "Dashboard (dark)", "04-applications.png": "Applications",
            "05-add-application.png": "Add application", "06-analytics.png": "Analytics",
            "07-admin-overview.png": "Admin overview", "08-admin-users.png": "User management",
            "09-mobile.png": "Mobile menu"
        };
        return `| ${labels[file]} | ![${labels[file]}](docs/screenshots/${file}) |`;
    }).join("\n");
    const replacement = `<!-- SCREENSHOTS:START -->\n\nGenerated with \`npm run screenshots\` from isolated \`*_demo\` data.\n\n| Screen | Image |\n|---|---|\n${rows}\n\n<!-- SCREENSHOTS:END -->`;
    const readme = fs.readFileSync(README, "utf8");
    if (!/<!-- SCREENSHOTS:START -->[\s\S]*<!-- SCREENSHOTS:END -->/.test(readme)) {
        die("README.md is missing the SCREENSHOTS markers.");
    }
    fs.writeFileSync(README, readme.replace(/<!-- SCREENSHOTS:START -->[\s\S]*<!-- SCREENSHOTS:END -->/, replacement));
};

const stop = (child) => {
    if (child && !child.killed) child.kill();
};

const installedBrowser = () => {
    const candidates = [
        process.env.PUPPETEER_EXECUTABLE_PATH,
        process.env.ProgramFiles && path.join(process.env.ProgramFiles, "Google", "Chrome", "Application", "chrome.exe"),
        process.env["ProgramFiles(x86)"] && path.join(process.env["ProgramFiles(x86)"], "Google", "Chrome", "Application", "chrome.exe"),
        process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe"),
        puppeteer.executablePath()
    ].filter(Boolean);
    return candidates.find((candidate) => fs.existsSync(candidate));
};

async function main() {
    const serverEnv = { ...process.env, ...parseEnv(path.join(ROOT, "server", ".env")) };
    const demoUri = demoDatabaseUri(serverEnv.MONGODB_URI);
    const env = { ...serverEnv, MONGODB_URI: demoUri, DEMO_PASSWORD: PASSWORD, PORT: "5000" };
    await Promise.all([assertPortAvailable(5000), assertPortAvailable(5173)]);
    await run(process.execPath, ["scripts/seedDemo.js"], { cwd: path.join(ROOT, "server"), env, stdio: "inherit" });
    const api = start("node", ["server.js"], { cwd: path.join(ROOT, "server"), env });
    const web = start(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "localhost"], { cwd: path.join(ROOT, "client"), env });
    try {
        await waitFor(`${API_URL}/`, "API");
        await waitFor(APP_URL, "Vite app");
        const sessions = { user: await login(USER_EMAIL), admin: await login(ADMIN_EMAIL) };
    fs.mkdirSync(OUT_DIR, { recursive: true });

    const args = (process.env.PUPPETEER_ARGS || "").split(" ").filter(Boolean);
    if (typeof process.getuid === "function" && process.getuid() === 0) args.push("--no-sandbox"); // Linux / Docker as root

    const executablePath = installedBrowser();
    if (!executablePath) die("Chrome was not found. Install Google Chrome or set PUPPETEER_EXECUTABLE_PATH.");
    const browser = await puppeteer.launch({
        headless: true,
        executablePath,
        args
    });

    const written = [];
    try {
        for (const shot of SHOTS) {
            const page = await browser.newPage();
            await page.setViewport(shot.viewport || DESKTOP);

            const session = shot.who ? sessions[shot.who] : null;
            await page.evaluateOnNewDocument((auth, theme) => {
                if (auth) {
                    localStorage.setItem("jobtrack_token", auth.token);
                    localStorage.setItem("jobtrack_user", JSON.stringify(auth.user));
                }
                localStorage.setItem("jobtrack_theme", theme);
            }, session, shot.theme);

            await page.goto(`${APP_URL}${shot.route}`, { waitUntil: "networkidle0", timeout: 45000 });
            await page.waitForSelector(shot.wait, { timeout: 15000 });

            if (shot.openMenu) {
                await page.click(".menu-btn");
                await page.waitForSelector(".sidebar.open", { timeout: 5000 });
                await sleep(450);
            }
            await sleep(shot.settle || 500);

            // Long pages: make the window as tall as the page, wait for the charts to redraw, then capture.
            // (Puppeteer's own fullPage option resizes the window mid-capture, which restarts chart animations.)
            if (shot.fullPage) {
                const height = await page.evaluate(() => document.documentElement.scrollHeight);
                await page.setViewport({ ...(shot.viewport || DESKTOP), height: Math.min(height, 4000) });
                await sleep(2500);
            }

            const target = path.join(OUT_DIR, shot.file);
            await page.screenshot({ path: target });
            written.push(shot.file);
            console.log(`  saved  ${shot.file}`);
            await page.close();
        }
        updateReadmeScreenshots();
    } finally {
        await browser.close();
    }
    } finally {
        stop(web);
        stop(api);
    }

    console.log(`\nDone: ${written.length} screenshots written to docs/screenshots/`);
}

main().catch((error) => {
    console.error(`Screenshot run failed: ${error.message}`);
    process.exitCode = 1;
});
