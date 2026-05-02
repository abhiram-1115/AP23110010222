# Stage 1

## REST API Contract

Base URL:

```http
https://api.campus-notifications.example/v1
```

Common headers:

```json
{
  "Authorization": "Bearer <token>",
  "Accept": "application/json",
  "Content-Type": "application/json"
}
```

Users are assumed to be pre-authorised, so the notification API does not define login or registration.

## Core Actions

| Action | Endpoint |
|---|---|
| List notifications | `GET /notifications` |
| Read one notification | `GET /notifications/{notificationId}` |
| Mark one notification as read | `PATCH /notifications/{notificationId}/read` |
| Mark all notifications as read | `PATCH /notifications/read-all` |
| Get unread count | `GET /notifications/unread-count` |
| Update preferences | `PUT /notification-preferences` |
| Subscribe to real-time notifications | `GET /notifications/stream` |

## `GET /notifications`

Query parameters:

| Name | Type | Required | Notes |
|---|---:|---:|---|
| `isRead` | boolean | no | `true` or `false` |
| `type` | string | no | `Event`, `Result`, `Placement` |
| `cursor` | string | no | pagination cursor |
| `limit` | number | no | default `20`, maximum `100` |

Response:

```json
{
  "data": [
    {
      "id": "ntf_01HX9",
      "studentId": 1042,
      "type": "Placement",
      "title": "Placement drive announced",
      "message": "Registration opens today.",
      "isRead": false,
      "createdAt": "2026-05-02T09:30:00.000Z",
      "readAt": null
    }
  ],
  "page": {
    "nextCursor": "eyJjcmVhdGVkQXQiOiIyMDI2LTA1LTAyIn0=",
    "hasMore": true
  }
}
```

## `GET /notifications/{notificationId}`

Response:

```json
{
  "id": "ntf_01HX9",
  "studentId": 1042,
  "type": "Placement",
  "title": "Placement drive announced",
  "message": "Registration opens today.",
  "metadata": {
    "company": "Example Corp",
    "deadline": "2026-05-07"
  },
  "isRead": false,
  "createdAt": "2026-05-02T09:30:00.000Z",
  "readAt": null
}
```

## `PATCH /notifications/{notificationId}/read`

Response:

```json
{
  "id": "ntf_01HX9",
  "isRead": true,
  "readAt": "2026-05-02T10:10:00.000Z"
}
```

## `PATCH /notifications/read-all`

Request:

```json
{
  "type": "Placement"
}
```

Response:

```json
{
  "updatedCount": 12
}
```

## `GET /notifications/unread-count`

Response:

```json
{
  "total": 18,
  "byType": {
    "Event": 4,
    "Result": 3,
    "Placement": 11
  }
}
```

## `PUT /notification-preferences`

Request:

```json
{
  "emailEnabled": true,
  "inAppEnabled": true,
  "types": {
    "Event": true,
    "Result": true,
    "Placement": true
  }
}
```

Response:

```json
{
  "studentId": 1042,
  "emailEnabled": true,
  "inAppEnabled": true,
  "types": {
    "Event": true,
    "Result": true,
    "Placement": true
  },
  "updatedAt": "2026-05-02T10:20:00.000Z"
}
```

## Real-Time Notifications

Use Server-Sent Events for browser delivery because notifications are server-to-client events.

```http
GET /notifications/stream
Accept: text/event-stream
Authorization: Bearer <token>
```

Event:

```text
id: ntf_01HX9
event: notification.created
data: {"id":"ntf_01HX9","type":"Placement","title":"Placement drive announced","createdAt":"2026-05-02T09:30:00.000Z"}
```

The server sends a `heartbeat` event every 30 seconds. Clients reconnect using the last event id.

# Stage 2

## Storage Choice

Use PostgreSQL. Notifications need relational access by student, read state, type, and time. PostgreSQL provides ACID transactions, composite indexes, partitioning, JSONB metadata, and predictable query planning for this workload.

## Schema

```sql
CREATE TYPE notification_type AS ENUM ('Event', 'Result', 'Placement');

CREATE TABLE students (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id),
  notification_type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_at TIMESTAMPTZ
);

CREATE TABLE notification_preferences (
  student_id BIGINT PRIMARY KEY REFERENCES students(id),
  email_enabled BOOLEAN NOT NULL DEFAULT true,
  in_app_enabled BOOLEAN NOT NULL DEFAULT true,
  event_enabled BOOLEAN NOT NULL DEFAULT true,
  result_enabled BOOLEAN NOT NULL DEFAULT true,
  placement_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_student_read_created
  ON notifications (student_id, is_read, created_at DESC);

CREATE INDEX idx_notifications_type_created_student
  ON notifications (notification_type, created_at DESC, student_id);
```

## Queries

List unread notifications:

```sql
SELECT id, notification_type, title, message, is_read, created_at, read_at
FROM notifications
WHERE student_id = $1
  AND is_read = false
ORDER BY created_at DESC
LIMIT $2;
```

Read one notification:

```sql
SELECT id, notification_type, title, message, metadata, is_read, created_at, read_at
FROM notifications
WHERE student_id = $1
  AND id = $2;
```

Mark one as read:

```sql
UPDATE notifications
SET is_read = true,
    read_at = now()
WHERE student_id = $1
  AND id = $2
RETURNING id, is_read, read_at;
```

Mark all as read:

```sql
UPDATE notifications
SET is_read = true,
    read_at = now()
WHERE student_id = $1
  AND is_read = false;
```

Unread count:

```sql
SELECT notification_type, count(*) AS unread_count
FROM notifications
WHERE student_id = $1
  AND is_read = false
GROUP BY notification_type;
```

## Scale Risks And Fixes

Large data volume can slow reads, writes, indexes, backups, and vacuum work. Use cursor pagination, composite indexes aligned with API filters, monthly partitioning by `created_at`, retention or archival for old notifications, read replicas for heavy reads, and cached unread counts.

# Stage 3

## Query Review

Original query:

```sql
SELECT *
FROM notifications
WHERE studentId = 1042
  AND read = false
ORDER BY createdAt DESC;
```

The intent is accurate, but the naming should match the schema: `student_id`, `is_read`, and `created_at`. It is slow because the table has millions of rows and the database may scan many rows, filter them, then sort by `created_at`.

Improved query:

```sql
SELECT id, notification_type, title, message, created_at
FROM notifications
WHERE student_id = 1042
  AND is_read = false
ORDER BY created_at DESC
LIMIT 50;
```

Supporting index:

```sql
CREATE INDEX idx_notifications_student_unread_recent
  ON notifications (student_id, created_at DESC)
  WHERE is_read = false;
```

Likely cost becomes `O(log n + k)`, where `k` is the number of returned rows. Without an index it trends toward `O(n log n)` because the database filters and sorts a large result.

Adding indexes on every column is not effective. It increases storage, slows inserts and updates, increases planner choices, and still may not serve compound filters. Indexes should match access patterns.

Students who got a placement notification in the last 7 days:

```sql
SELECT DISTINCT student_id
FROM notifications
WHERE notification_type = 'Placement'
  AND created_at >= now() - interval '7 days';
```

Suggested index:

```sql
CREATE INDEX idx_notifications_placement_recent
  ON notifications (created_at DESC, student_id)
  WHERE notification_type = 'Placement';
```

# Stage 4

Fetching on every page load overloads the database because repeated reads hit the same hot rows. I would combine these strategies:

| Strategy | Benefit | Tradeoff |
|---|---|---|
| SSE push | New notifications arrive without polling | Requires long-lived connections |
| Cache unread count | Removes frequent count queries | Needs invalidation on read/create |
| Cursor pagination | Avoids expensive offset scans | Slightly more client state |
| Read replica | Protects primary database | Replication lag is possible |
| Client cache with ETag | Prevents repeated full payload downloads | Requires cache headers and versioning |
| Batch mark-read updates | Reduces write pressure | Read state may update slightly later |

Recommended flow: page load requests unread count and first page only; real-time SSE pushes new notifications; subsequent pages use cursor pagination; cached counts are updated after notification creation and read events.

# Stage 5

## Problems In The Proposed Bulk Implementation

The loop is sequential and couples database writes, email calls, and real-time pushes. A failure halfway leaves mixed state. It has no idempotency key, no retry strategy, no dead-letter queue, no concurrency control, and no audit trail. If email fails for 200 students, those students need retry without duplicating already completed in-app notifications.

DB persistence and email sending should not happen in the same blocking transaction. Save the notification and an outbox event transactionally, then process email and push delivery asynchronously. This keeps the source of truth reliable while allowing retries for unstable external services.

## Revised Pseudocode

```text
function notifyAll(studentIds, payload):
  campaignId = createCampaign(payload)

  transaction:
    for batch in chunks(studentIds, 1000):
      insert notifications with campaignId and idempotency keys
      insert outbox rows for email delivery
      insert outbox rows for in_app_push delivery

  return { campaignId, acceptedCount: studentIds.length }

worker processOutbox():
  rows = claim pending outbox rows with SKIP LOCKED limit 500
  for row in rows:
    try:
      if row.channel == "email":
        sendEmail(row.studentId, row.payload)
      if row.channel == "in_app_push":
        pushToApp(row.studentId, row.payload)
      mark row delivered
    catch transient error:
      increment attempt count
      schedule retry with exponential backoff
    catch permanent error:
      move row to dead_letter table
```

For the 200 failed email calls, query failed outbox rows for the campaign and retry them. Already delivered in-app notifications remain untouched because each channel has its own delivery row and idempotency key.

# Stage 6

## Priority Inbox Approach

The code in `notification_app_be/src/priority.js` computes the top 10 unread notifications. It ranks by notification type and recency:

```text
priority = typeWeight * 0.70 + recencyScore * 0.30
```

Weights:

| Type | Weight |
|---|---:|
| Placement | 100 |
| Result | 70 |
| Event | 45 |

`recencyScore` starts at `100` and decreases by one point per hour. The code filters read notifications, computes scores, sorts by priority, and returns the top `N`.

For continuous arrival of new notifications, maintain a bounded min-heap or sorted top-N structure per student. When a new unread notification arrives, compute its score and insert it only if the top-N structure has room or the new score beats the lowest current score. This makes each update `O(log N)`, and because `N` is usually 10, 15, or 20, the update cost is effectively constant. Periodic refresh is still needed because recency scores decay over time.

Run:

```bash
ACCESS_TOKEN=<token> npm run priority
```

Local API:

```http
GET http://localhost:3001/priority-notifications?limit=10
```

