# Notification App Backend

This backend contains the Stage 6 top-priority inbox implementation and a small local API for displaying ranked unread notifications.

## Endpoint

```http
GET /priority-notifications?limit=10
```

## Priority Formula

```text
priority = notificationTypeWeight * 0.70 + recencyScore * 0.30
```

Type weights:

- `Placement`: 100
- `Result`: 70
- `Event`: 45

`recencyScore` starts at 100 and decreases by one point per hour since creation, with a minimum of 0.

## Run

```bash
ACCESS_TOKEN=<token> PORT=3001 npm run start:notifications
```

CLI output:

```bash
ACCESS_TOKEN=<token> npm run priority
```

