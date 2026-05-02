# Vehicle Maintenance Scheduler

Microservice that fetches depots and maintenance tasks from protected APIs, then solves a 0/1 knapsack optimisation for each depot.

## Endpoint

```http
GET /schedule
```

## Algorithm

The scheduler uses a one-dimensional dynamic programming table:

- `Duration` is the task weight.
- `Impact` is the task value.
- `MechanicHours` is the capacity.
- Time complexity is `O(numberOfTasks * mechanicHours)`.
- Space complexity is `O(mechanicHours + selectedTasks)`.

## Run

```bash
ACCESS_TOKEN=<token> PORT=3000 npm run start:vehicle
```

Then call:

```bash
curl http://localhost:3000/schedule
```

