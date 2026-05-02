# Backend Evaluation Workspace

This repository contains three backend deliverables:

- `logger_middleware`: reusable protected logging client.
- `vehicle_maintaince_scheduler`: vehicle maintenance scheduling microservice.
- `notification_app_be`: notification priority inbox implementation.
- `notification_system_design.md`: notification platform architecture, API contract, schema, scaling notes, and reliability plan.

## Environment

Create a local `.env` file or export these variables before running the services:

```bash
ACCESS_TOKEN=<evaluation-service-token>
PORT=3000
```

## Run

```bash
npm run start:vehicle
npm run start:notifications
npm run priority
npm run check
```

The local services do not implement user login because users are assumed to be pre-authorised.

