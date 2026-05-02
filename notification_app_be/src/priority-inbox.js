require("../../shared-env");

const { fetchPriorityInbox } = require("./notification-service");

async function main() {
  const limit = Number(process.argv[2] || 10);
  const result = await fetchPriorityInbox(limit);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});

