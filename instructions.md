# Final Setup Instructions

## 1. Open The Project

```bash
cd Affrodmed_Task
```

## 2. Add Your Access Token

Create a `.env` file in the project root:

```bash
touch .env
```

Add this line inside `.env`:

```bash
ACCESS_TOKEN=your_access_token_here
```

Replace `your_access_token_here` with the token received from the authentication API.

## 3. Run Local Tests

```bash
npm run check
```

Expected result: the command exits without errors.

## 4. Start Vehicle Maintenance Scheduler

```bash
npm run start:vehicle
```

Open Postman or Insomnia and call:

```http
GET http://127.0.0.1:3000/schedule
```

Take a screenshot showing:

- Request URL
- Response body
- Response time

## 5. Start Notification Priority API

Open another terminal:

```bash
npm run start:notifications
```

Open Postman or Insomnia and call:

```http
GET http://127.0.0.1:3001/priority-notifications?limit=10
```

Take a screenshot showing:

- Request URL
- Response body
- Response time

## 6. Run Priority Inbox From CLI

```bash
npm run priority
```

## 7. Important Files And Folders

```text
logger_middleware/
vehicle_maintaince_scheduler/
notification_app_be/
notification_system_design.md
instructions.md
README.md
package.json
.gitignore
```

## 8. Before Final Upload

Make sure these are not included:

```text
.git/
node_modules/
.env
```

The submitted repository should contain source code, markdown files, and screenshots only.

