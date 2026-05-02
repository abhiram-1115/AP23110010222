const { Log } = require("../../logger_middleware/src");
const { NOTIFICATIONS_URL } = require("./config");
const { getJson } = require("./http-client");
const { getTopPriorityNotifications } = require("./priority");

function extractNotifications(payload) {
  return payload.notifications || payload.Notifications || [];
}

async function fetchPriorityInbox(limit = 10) {
  await Log("backend", "info", "service", `Starting priority inbox calculation with limit ${limit}`);
  const payload = await getJson(NOTIFICATIONS_URL, "service");
  const notifications = extractNotifications(payload);
  await Log("backend", "info", "service", `Fetched ${notifications.length} notifications for priority ranking`);
  const priorityNotifications = getTopPriorityNotifications(notifications, limit);
  await Log("backend", "info", "service", `Selected ${priorityNotifications.length} priority notifications`);
  return { priorityNotifications };
}

module.exports = { fetchPriorityInbox, extractNotifications };

