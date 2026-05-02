# Priority Inbox Output Capture

Use Postman or Insomnia to capture a screenshot with:

- Method: `GET`
- URL: `http://localhost:3001/priority-notifications?limit=10`
- Response time visible in the client
- JSON response visible in the response pane

Expected response shape:

```json
{
  "priorityNotifications": [
    {
      "id": "example-notification-id",
      "type": "Placement",
      "message": "Corporation hiring",
      "timestamp": "2026-04-22 17:53:38",
      "priorityScore": 72.54
    }
  ]
}
```

