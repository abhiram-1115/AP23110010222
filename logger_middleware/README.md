# Logger Middleware

Reusable logging client for backend services.

## Usage

```javascript
const { Log } = require("../logger_middleware/src");

await Log("backend", "info", "service", "Fetched depot list successfully");
await Log("backend", "error", "handler", "received string, expected bool");
```

## Environment

```bash
ACCESS_TOKEN=<evaluation-service-token>
```

The function validates `stack`, `level`, and `package` before sending logs to the protected log API. Logging failures are swallowed so application traffic is not interrupted.

