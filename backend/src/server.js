import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { scheduleInternshipRefreshJob } from "./jobs/queues.js";
import { ensureSeedData } from "./services/seed.service.js";
import { logger } from "./utils/logger.js";

async function bootstrap() {
  await connectDatabase();
  await ensureSeedData();
  await scheduleInternshipRefreshJob();

  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info(`API server running on port ${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  logger.error("Failed to start server", error);
  process.exit(1);
});
