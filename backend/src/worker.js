import { Worker } from "bullmq";
import { connectDatabase } from "./config/database.js";
import { redis } from "./config/redis.js";
import { internshipQueueName } from "./jobs/queues.js";
import { processInternshipRefreshJob } from "./jobs/internship-refresh.job.js";
import { logger } from "./utils/logger.js";

async function bootstrapWorker() {
  await connectDatabase();

  const worker = new Worker(
    internshipQueueName,
    async () => processInternshipRefreshJob(),
    {
      connection: redis,
    },
  );

  worker.on("completed", (job, result) => {
    logger.info("Internship refresh job completed", { jobId: job.id, result });
  });

  worker.on("failed", (job, error) => {
    logger.error("Internship refresh job failed", { jobId: job?.id, error: error.message });
  });
}

bootstrapWorker().catch((error) => {
  logger.error("Failed to start worker", error);
  process.exit(1);
});
