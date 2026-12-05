const { spawn } = require("child_process");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const services = [
    {
        name: "Products API",
        script: path.join(projectRoot, "node_modules", "json-server", "lib", "cli", "bin.js"),
        args: ["--watch", "data/db.json", "--port", "3500"]
    },
    {
        name: "React app",
        script: path.join(projectRoot, "node_modules", "react-scripts", "scripts", "start.js"),
        args: []
    }
];

const children = [];
let stopping = false;

function stopAll(exitCode) {
    if (stopping) {
        return;
    }

    stopping = true;
    process.exitCode = exitCode;
    children.forEach((child) => child.kill());
}

services.forEach((service) => {
    const child = spawn(process.execPath, [service.script, ...service.args], {
        cwd: projectRoot,
        env: {
            ...process.env,
            ...(service.name === "React app" ? { DISABLE_ESLINT_PLUGIN: "true" } : {})
        },
        stdio: "inherit"
    });

    children.push(child);

    child.on("error", (error) => {
        console.error(`Unable to start ${service.name}:`, error);
        stopAll(1);
    });

    child.on("exit", (code, signal) => {
        if (stopping) {
            return;
        }

        const status = signal ? `signal ${signal}` : `exit code ${code}`;
        console.error(`${service.name} stopped with ${status}.`);
        stopAll(code === 0 ? 0 : (code || 1));
    });
});

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
