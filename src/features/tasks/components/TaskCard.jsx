import { CalendarDays, CheckCircle2, Circle, Clock3, Trash2, Pencil, } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { deleteTaskAsync, updateTaskStatusAsync, } from "../taskSlice";
import { createNotificationAsync, getNotificationOwnerKey, deleteNotificationAsync, } from "../../notifications/notificationSlice";
import { selectNotifications } from "../../settings/settingsSelectors";
import Modal from "../../../components/ui/Modal";

const TaskCard = ({ task, onEdit }) => {
    const dispatch = useDispatch();
    const notifications = useSelector(selectNotifications);

    const ownerKey = useSelector((state) =>
        getNotificationOwnerKey(state.auth)
    );

    const apiNotifications = useSelector(
        (state) => state.notifications.notifications
    );

    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const handleStatusChange = async (event) => {
        const newStatus = event.target.value;

        try {
            await dispatch(
                updateTaskStatusAsync({
                    id: task.id,
                    status: newStatus,
                })
            ).unwrap();

            // Delete API-backed deadline reminders when the task is completed.
            if (newStatus === "Completed" && ownerKey) {
                const deadlineReminders = apiNotifications.filter(
                    (notification) =>
                        notification.type === "deadline-reminder" &&
                        String(notification.relatedTaskId) === String(task.id)
                );

                for (const reminder of deadlineReminders) {
                    try {
                        await dispatch(
                            deleteNotificationAsync({
                                ownerKey,
                                id: reminder.id,
                            })
                        ).unwrap();
                    } catch (notificationError) {
                        console.error(
                            "Task status changed, but a deadline reminder could not be deleted:",
                            notificationError
                        );
                    }
                }
            }

            if (notifications.taskUpdates && ownerKey) {
                await dispatch(
                    createNotificationAsync({
                        ownerKey,
                        type:
                            newStatus === "Completed"
                                ? "task-completed"
                                : "task-updated",
                        title:
                            newStatus === "Completed"
                                ? "Task completed"
                                : "Task status updated",
                        message: task.title,
                        relatedTaskId: task.id,
                    })
                ).unwrap();
            }
        } catch (error) {
            console.error("Failed to update task or create notification:", error);
        }
    };

    const handleDelete = async () => {
        try {
            await dispatch(deleteTaskAsync(task.id)).unwrap();

            if (ownerKey) {
                try {
                    await dispatch(
                        createNotificationAsync({
                            ownerKey,
                            type: "task-deleted",
                            title: "Task deleted",
                            message: task.title,
                        })
                    ).unwrap();
                } catch (notificationError) {
                    console.error(
                        "Task was deleted, but its notification failed:",
                        notificationError
                    );
                }
            }

            setShowDeleteModal(false);
        } catch (error) {
            console.error("Task deletion failed:", error);
        }
    };

    const isCompleted = task.status === "Completed";

    const statusIcon =
        task.status === "Completed" ? (
            <CheckCircle2 size={20} className="text-emerald-500" />
        ) : task.status === "In Progress" ? (
            <Clock3 size={20} className="text-amber-500" />
        ) : (
            <Circle size={20} className="text-slate-300 dark:text-slate-600" />
        );

    const priorityStyle =
        task.priority === "High"
            ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
            : task.priority === "Medium"
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                : "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

    return (
        <>
            <article
                className={`group rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md dark:bg-slate-900 dark:hover:border-slate-700 ${isCompleted
                    ? "border-slate-200/70 dark:border-slate-800"
                    : "border-slate-200/80 dark:border-slate-800"
                    }`}
            >
                <div className="flex items-start gap-3.5 sm:gap-4">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800/80">
                        {statusIcon}
                    </div>

                    <div className="min-w-0 flex-1">
                        {/* Task title and priority */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                                <h3
                                    className={`wrap-break-words text-sm font-semibold leading-6 sm:text-base ${isCompleted
                                        ? "text-slate-400 line-through dark:text-slate-500"
                                        : "text-slate-900 dark:text-slate-100"
                                        }`}
                                >
                                    {task.title}
                                </h3>

                                <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                    {task.description}
                                </p>
                            </div>

                            <span
                                className={`w-fit shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${priorityStyle}`}
                            >
                                {task.priority} Priority
                            </span>
                        </div>

                        {/* Task details and actions */}
                        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <CalendarDays
                                    size={15}
                                    className="shrink-0 text-slate-400 dark:text-slate-500"
                                />
                                <span className="truncate">
                                    {task.dueDate || "No due date"}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => onEdit(task)}
                                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
                                    aria-label={`Edit ${task.title}`}
                                >
                                    <Pencil size={14} />
                                    <span>Edit</span>
                                </button>

                                <select
                                    value={task.status}
                                    onChange={handleStatusChange}
                                    className="h-9 min-w-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600"
                                    aria-label={`Change status for ${task.title}`}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(true)}
                                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 dark:hover:border-rose-500/20 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                    aria-label={`Delete ${task.title}`}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </article>

            {/* Delete confirmation modal */}
            <Modal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Delete task?"
            >
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                        "{task.title}"
                    </span>
                    ? This action cannot be undone.
                </p>

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={() => setShowDeleteModal(false)}
                        className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
                    >
                        Delete Task
                    </button>
                </div>
            </Modal>
        </>
    );
};

export default TaskCard;