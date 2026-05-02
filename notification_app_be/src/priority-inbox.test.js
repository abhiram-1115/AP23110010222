const assert = require("node:assert/strict");
const { getTopPriorityNotifications, PriorityInbox } = require("./priority");

const nowMs = Date.parse("2026-05-02T12:00:00.000Z");
const notifications = [
  {
    ID: "event-old",
    Type: "Event",
    Message: "Workshop",
    Timestamp: "2026-04-30T12:00:00.000Z",
  },
  {
    ID: "placement-new",
    Type: "Placement",
    Message: "Hiring drive",
    Timestamp: "2026-05-02T11:00:00.000Z",
  },
  {
    ID: "result-new",
    Type: "Result",
    Message: "Exam results",
    Timestamp: "2026-05-02T11:30:00.000Z",
  },
  {
    ID: "read-placement",
    Type: "Placement",
    Message: "Already read",
    Timestamp: "2026-05-02T11:45:00.000Z",
    isRead: true,
  },
];

const top = getTopPriorityNotifications(notifications, 2, nowMs);
assert.deepEqual(top.map((item) => item.id), ["placement-new", "result-new"]);

const inbox = new PriorityInbox(2, () => nowMs);
for (const notification of notifications) {
  inbox.add(notification);
}
assert.deepEqual(inbox.list().map((item) => item.id), ["placement-new", "result-new"]);

