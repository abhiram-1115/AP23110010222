require("../../shared-env");

const http = require("node:http");
const { Log } = require("../../logger_middleware/src");
const { HOST, PORT } = require("./config");
const { fetchPriorityInbox } = require("./notification-service");

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
  });
  response.end(JSON.stringify(body, null, 2));
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "GET" && url.pathname === "/health") {
    await Log("backend", "debug", "handler", "Health check requested for notification app");
    return sendJson(response, 200, { status: "ok" });
  }

  if (request.method === "GET" && url.pathname === "/priority-notifications") {
    const limit = Number(url.searchParams.get("limit") || 10);
    try {
      await Log("backend", "info", "handler", `Received priority notifications request with limit ${limit}`);
      const data = await fetchPriorityInbox(limit);
      return sendJson(response, 200, data);
    } catch (error) {
      await Log("backend", "error", "handler", `Priority notifications request failed: ${error.message}`);
      return sendJson(response, 500, {
        error: "PRIORITY_INBOX_FAILED",
        message: error.message,
      });
    }
  }

  await Log("backend", "warn", "handler", `Unhandled route ${request.method} ${url.pathname}`);
  return sendJson(response, 404, { error: "NOT_FOUND" });
});

server.listen(PORT, HOST, async () => {
  await Log("backend", "info", "config", `Notification service started on ${HOST}:${PORT}`);
});
