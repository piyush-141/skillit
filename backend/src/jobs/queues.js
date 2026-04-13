import { Queue } from "bullmq";
import { redis } from "../config/redis.js";

export const internshipQueueName = "internship-refresh";

export const internshipQueue = new Queue(internshipQueueName, {
  connection: redis,
});

export async function scheduleInternshipRefreshJob() {
  await internshipQueue.add(
    "refresh-internships",
    {},
    {
      jobId: "refresh-internships-recurring",
      repeat: {
        every: 30 * 60 * 1000,
      },
      removeOnComplete: 10,
      removeOnFail: 10,
    },
  );
}
