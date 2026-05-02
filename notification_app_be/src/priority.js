const TYPE_WEIGHTS = {
  Placement: 100,
  placement: 100,
  Result: 70,
  result: 70,
  Event: 45,
  event: 45,
};

function normalizeNotification(notification) {
  const id = notification.ID || notification.Id || notification.id;
  const type = notification.Type || notification.type || "Event";
  const message = notification.Message || notification.message || "";
  const timestamp = notification.Timestamp || notification.timestamp || notification.createdAt;
  const isRead = Boolean(notification.IsRead ?? notification.isRead ?? notification.read ?? false);
  const createdAtMs = Date.parse(timestamp);

  if (!id || Number.isNaN(createdAtMs)) {
    throw new Error(`Invalid notification: ${JSON.stringify(notification)}`);
  }

  return {
    id,
    type,
    message,
    timestamp,
    isRead,
    createdAtMs,
  };
}

function scoreNotification(notification, nowMs = Date.now()) {
  const ageHours = Math.max(0, (nowMs - notification.createdAtMs) / 3600000);
  const recencyScore = Math.max(0, 100 - ageHours);
  const typeScore = TYPE_WEIGHTS[notification.type] ?? 40;
  return Number((typeScore * 0.7 + recencyScore * 0.3).toFixed(4));
}

function comparePriority(left, right) {
  if (right.priorityScore !== left.priorityScore) {
    return right.priorityScore - left.priorityScore;
  }
  return right.createdAtMs - left.createdAtMs;
}

function getTopPriorityNotifications(notifications, limit = 10, nowMs = Date.now()) {
  const size = Math.max(0, Number(limit) || 10);
  return notifications
    .map(normalizeNotification)
    .filter((notification) => !notification.isRead)
    .map((notification) => ({
      id: notification.id,
      type: notification.type,
      message: notification.message,
      timestamp: notification.timestamp,
      priorityScore: scoreNotification(notification, nowMs),
      createdAtMs: notification.createdAtMs,
    }))
    .sort(comparePriority)
    .slice(0, size)
    .map(({ createdAtMs, ...notification }) => notification);
}

class PriorityInbox {
  constructor(limit = 10, nowMsProvider = () => Date.now()) {
    this.limit = limit;
    this.nowMsProvider = nowMsProvider;
    this.items = [];
  }

  add(notification) {
    const [ranked] = getTopPriorityNotifications([notification], 1, this.nowMsProvider());
    if (!ranked) {
      return this.items;
    }

    this.items.push(ranked);
    this.items.sort((left, right) => {
      if (right.priorityScore !== left.priorityScore) {
        return right.priorityScore - left.priorityScore;
      }
      return Date.parse(right.timestamp) - Date.parse(left.timestamp);
    });
    this.items = this.items.slice(0, this.limit);
    return this.items;
  }

  list() {
    return [...this.items];
  }
}

module.exports = {
  getTopPriorityNotifications,
  scoreNotification,
  normalizeNotification,
  PriorityInbox,
};

