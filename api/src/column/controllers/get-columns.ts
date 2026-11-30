import { db } from "../../database";

async function getColumns(projectId: string) {
  return db.query.column.findMany({
    where: { projectId },
    orderBy: { position: "asc" },
  });
}

export default getColumns;