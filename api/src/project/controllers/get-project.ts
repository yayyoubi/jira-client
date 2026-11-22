import { db } from "../../database";

async function getProject(id : string, workspaceId : string) {
    const projectData = await db.query.project.findFirst({
        where : {
            id,
            organizationId :workspaceId
        },
        with: {
            tasks : true
        }
    })

    if (!projectData) {
        throw new Error("Project not found")
    }

    return projectData
}

export default getProject