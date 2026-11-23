import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { CheckCheck, BellOff, } from "lucide-react";
import { selectAllNotifications, selectUnreadNotificationCount } from "../notificationSelectors";
import { clearNotificationsAsync, deleteNotificationAsync, fetchNotificationsAsync, getNotificationOwnerKey, markAllNotificationsReadAsync, markNotificationAsReadAsync, } from "../notificationSlice";
import NotificationItem from "./NotificationItem";
import Modal from "../../../components/ui/Modal";

const NotificationPanel = ({ onClose }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const notifications = useSelector(selectAllNotifications);
    const unreadCount = useSelector(selectUnreadNotificationCount);
    const [isClearModalOpen, setIsClearModalOpen] = useState(false);

    const ownerKey = useSelector((state) =>
        getNotificationOwnerKey(state.auth)
    );

    useEffect(() => {
        if (ownerKey) {
            dispatch(fetchNotificationsAsync(ownerKey));
        }
    }, [dispatch, ownerKey]);

    const handleMarkAsRead = async (id) => {
        if (!ownerKey) return;

        try {
            await dispatch(
                markNotificationAsReadAsync({ id, ownerKey })
            ).unwrap();
        } catch (error) {
            console.error("Failed to mark notification as read:", error);
        }
    };

    const handleMarkAllAsRead = async () => {
        if (!ownerKey) return;

        try {
            await dispatch(
                markAllNotificationsReadAsync(ownerKey)
            ).unwrap();
        } catch (error) {
            console.error("Failed to mark all notifications as read:", error);
        }
    };

    const handleDelete = async (id) => {
        if (!ownerKey) return;

        try {
            await dispatch(
                deleteNotificationAsync({ id, ownerKey })
            ).unwrap();
        } catch (error) {
            console.error("Failed to delete notification:", error);
        }
    };

    const handleConfirmClearAll = async () => {
        if (!ownerKey) return;

        try {
            await dispatch(clearNotificationsAsync(ownerKey)).unwrap();
            setIsClearModalOpen(false);
        } catch (error) {
            console.error("Failed to clear notifications:", error);
        }
    };

    const handleClearAll = () => {
        setIsClearModalOpen(true);
    };

    const handleNotificationAction = (notification) => {
        if (notification.relatedTaskId) {
            onClose();

            navigate("/tasks", {
                state: {
                    openTaskId: notification.relatedTaskId,
                },
            });

            return;
        }

        if (notification.relatedProjectId) {
            onClose();

            navigate("/projects", {
                state: {
                    openProjectId: notification.relatedProjectId,
                },
            });
        }
    };

    return (
        <>
            <div className="fixed inset-x-3 top-18 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-100">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                            Notifications
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {unreadCount > 0
                                ? `${unreadCount} unread`
                                : "You're all caught up"}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={handleMarkAllAsRead}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-slate-800"
                            >
                                <CheckCheck size={15} />
                                Mark all read
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleClearAll}
                            disabled={notifications.length === 0}
                            className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-rose-400 dark:hover:bg-slate-800"
                        >
                            Clear all
                        </button>
                    </div>
                </div>

                {/* Notifications */}
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                            <BellOff
                                size={21}
                                className="text-slate-400 dark:text-slate-500"
                            />
                        </div>

                        <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                            No notifications
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Activity from your workspace will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="max-h-[min(30rem,calc(100vh-10rem))] overflow-y-auto">
                        {notifications.map((notification) => (
                            <NotificationItem
                                key={notification.id}
                                notification={notification}
                                onRead={handleMarkAsRead}
                                onDelete={handleDelete}
                                onAction={handleNotificationAction}
                            />
                        ))}
                    </div>
                )}
            </div >

            <Modal
                isOpen={isClearModalOpen}
                onClose={() => setIsClearModalOpen(false)}
                title="Clear all notifications"
            >
                <div className="space-y-5">
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                        Are you sure you want to clear all notifications? This action cannot be undone.
                    </p>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setIsClearModalOpen(false)
                            }}
                            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleConfirmClearAll}
                            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 cursor-pointer"
                        >
                            Clear all
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

export default NotificationPanel;