const BASE_URL = process.env.EVALUATION_BASE_URL || "http://20.207.122.201/evaluation-service";

module.exports = {
  NOTIFICATIONS_URL: `${BASE_URL}/notifications`,
  HOST: process.env.HOST || "127.0.0.1",
  PORT: Number(process.env.PORT || 3001),
};
