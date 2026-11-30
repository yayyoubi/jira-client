import Activity from "@/components/activity";
import CommentInput from "#/components/activity/comment-input";

import { Timeline } from "@/components/ui/timeline";
import useGetActivitiesByTaskId from "#/hooks/queries/activity/use-get-activities-by-task-id";
import useGetProject from "@/hooks/queries/project/use-get-project";
import useGetTask from "@/hooks/queries/task/use-get-task";
import TaskDescription from "./task-description";
import TaskTitle from "./task-title";
import { authClient } from "#/lib/auth-client";
import { isCommentActivity } from "#/lib/comment-activity";
import useProjectStore from "#/store/project";
type TaskDetailsContentProps = {
    taskId: string | undefined;
    workspaceId: string;
};


export default function TaskDetailsContent({
    taskId,
    workspaceId,
}: TaskDetailsContentProps) {
    const { data: task } = useGetTask(taskId ?? "", workspaceId);
    const { project } = useProjectStore()
    const { data: activities = [] } = useGetActivitiesByTaskId(taskId ?? "", workspaceId);
    const { data: session } = authClient.useSession();
    const user = session?.user;


    if (!taskId) return null;

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2.5">


                <p className="text-xs font-semibold text-foreground/70">
                    {project?.slug}-{task?.number}
                </p>

                <TaskTitle taskId={taskId} workspaceId={workspaceId} />
                <TaskDescription taskId={taskId} workspaceId={workspaceId} />
            </div>
            <span className="text-sm font-medium text-muted-foreground h-[1px] bg-border w-full block shrink-0" />
            <div className="flex flex-col gap-4">
                <h1 className="text-md font-semibold">{"Activity"}</h1>
                {user?.id && taskId && <CommentInput taskId={taskId} workspaceId={workspaceId} />}
                {activities.length > 0 ? (
                    <Timeline>
                        {activities.map((activity, index) => {
                            const nextActivity = activities[index + 1];
                            const showConnector =
                                !isCommentActivity(activity) &&
                                Boolean(nextActivity) &&
                                !isCommentActivity(nextActivity);


                            return (
                                <Activity
                                    key={activity.id}
                                    activity={activity}
                                    step={activities.length - index}
                                    showConnector={showConnector}
                                />
                            );
                        })}
                    </Timeline>
                ) : (
                    <p className="text-sm font-medium text-muted-foreground">
                        No activity yet
                    </p>
                )}
            </div>
        </div>
    );
}
