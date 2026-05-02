const LOG_URL = process.env.LOG_API_URL || "http://20.207.122.201/evaluation-service/logs";

const VALID_STACKS = new Set(["backend", "frontend"]);
const VALID_LEVELS = new Set(["debug", "info", "warn", "error", "fatal"]);
const VALID_PACKAGES = new Set([
  "auth",
  "config",
  "middleware",
  "utils",
  "handler",
  "controller",
  "service",
  "route",
  "repository",
  "db",
]);

function validateLogInput(stack, level, packageName, message) {
  if (!VALID_STACKS.has(stack)) {
    throw new Error(`invalid stack: ${stack}`);
  }
  if (!VALID_LEVELS.has(level)) {
    throw new Error(`invalid level: ${level}`);
  }
  if (!VALID_PACKAGES.has(packageName)) {
    throw new Error(`invalid package: ${packageName}`);
  }
  if (typeof message !== "string" || message.trim().length === 0) {
    throw new Error("message must be a non-empty string");
  }
}

async function Log(stack, level, packageName, message) {
  try {
    validateLogInput(stack, level, packageName, message);
    const token = process.env.ACCESS_TOKEN || process.env.LOG_API_TOKEN;
    if (!token) {
      return null;
    }

    const response = await fetch(LOG_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        stack,
        level,
        package: packageName,
        message,
      }),
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

module.exports = { Log };

