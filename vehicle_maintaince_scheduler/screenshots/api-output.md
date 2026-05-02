# Vehicle Scheduler API Output Capture

Use Postman or Insomnia to capture a screenshot with:

- Method: `GET`
- URL: `http://localhost:3000/schedule`
- Response time visible in the client
- JSON response visible in the response pane

Expected response shape:

```json
{
  "schedules": [
    {
      "depotId": 1,
      "mechanicHours": 60,
      "totalDuration": 60,
      "totalImpact": 123,
      "selectedTaskCount": 18,
      "selectedTasks": [
        {
          "taskId": "example-task-id",
          "duration": 3,
          "impact": 7
        }
      ]
    }
  ]
}
```

