import { db } from "../../database";

async function getActivitiesFromTaskId(taskId: string) {
  const activities = await db.query.activity.findMany({
    where: {
      taskId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  activities.forEach((x) => {
    if (x.content) {
      x.content = x.content.replace(/\n+/g, "\n");
    }
  });

  return activities;
}

export default getActivitiesFromTaskId;