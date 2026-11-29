import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { CheckCircle2, Clock3, ListTodo, Plus, Search, X, } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { selectAllTasks, selectCompletedTasks, selectInProgressTasks, selectPendingTasks, } from "../features/tasks/taskSelectors";
import TaskForm from "../features/tasks/components/TaskForm";
import TaskList from "../features/tasks/components/TaskList";
import Modal from "../components/ui/Modal";
import { fetchTasks } from "../features/tasks/taskSlice";
import { fetchProjects } from "../features/projects/projectSlice";

const Tasks = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(fetchTasks());
        dispatch(fetchProjects());
    }, [dispatch]);

    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const tasks = useSelector(selectAllTasks);
    const taskStatus = useSelector((state) => state.tasks.status);
    const taskError = useSelector((state) => state.tasks.error);

    const completedTasks = useSelector(selectCompletedTasks);
    const inProgressTasks = useSelector(selectInProgressTasks);
    const pendingTasks = useSelector(selectPendingTasks);

    useEffect(() => {
        const openTaskId = location.state?.openTaskId;

        if (!openTaskId || taskStatus !== "succeeded") {
            return;
        }

        const taskToOpen = tasks.find(
            (task) => Number(task.id) === Number(openTaskId)
        );

        if (taskToOpen) {
            setEditingTask(taskToOpen);
        }

        navigate(location.pathname, {
            replace: true,
            state: null,
        });
    }, [location, navigate, taskStatus, tasks]);

    useEffect(() => {
        const status = new URLSearchParams(location.search).get("status");

        if (
            status &&
            ["All", "Pending", "In Progress", "Completed"].includes(status)
        ) {
            setFilter(status);
        }
    }, [location.search]);

    const stats = useMemo(
        () => [
            {
                label: "All Tasks",
                value: tasks.length,
                icon: ListTodo,
                iconStyle:
                    "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300",
            },
            {
                label: "In Progress",
                value: inProgressTasks.length,
                icon: Clock3,
                iconStyle:
                    "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
            },
            {
                label: "Completed",
                value: completedTasks.length,
                icon: CheckCircle2,
                iconStyle:
                    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
            },
            {
                label: "Pending",
                value: pendingTasks.length,
                icon: ListTodo,
                iconStyle:
                    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
            },
        ],
        [
            tasks.length,
            inProgressTasks.length,
            completedTasks.length,
            pendingTasks.length,
        ]
    );

    const filters = [
        { label: "All", count: tasks.length },
        { label: "Pending", count: pendingTasks.length },
        { label: "In Progress", count: inProgressTasks.length },
        { label: "Completed", count: completedTasks.length },
    ];

    const closeTaskForm = () => {
        setShowForm(false);
        setEditingTask(null);
    };

    return (
        <div className="mx-auto w-full max-w-340 space-y-7">
            {/* Page heading */}
            <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
                        Workspace
                    </p>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        Tasks
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                        Manage your tasks, track progress, and stay on top of
                        your work.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setEditingTask(null);
                        setShowForm(true);
                    }}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:w-auto"
                >
                    <Plus size={18} />
                    New Task
                </button>
            </section>

            {/* Task statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                        {stat.label}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                        {stat.value}
                                    </p>
                                </div>

                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconStyle}`}
                                >
                                    <Icon size={20} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Create / edit task modal */}
            <Modal
                isOpen={showForm || editingTask !== null}
                onClose={closeTaskForm}
                title={editingTask ? "Edit Task" : "Create New Task"}
                closeOnOverlayClick={false}
                closeOnEscape={false}
            >
                <TaskForm
                    task={editingTask}
                    onClose={closeTaskForm}
                />
            </Modal>

            {/* Search and status filters */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="relative w-full xl:max-w-md">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search tasks by title or description..."
                            aria-label="Search tasks"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-800"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <div className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-xl bg-slate-100/80 p-1 dark:bg-slate-800/80">
                        {filters.map((item) => (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => setFilter(item.label)}
                                aria-pressed={filter === item.label}
                                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all sm:px-3.5 ${filter === item.label
                                    ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                                    }`}
                            >
                                {item.label}
                                <span
                                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${filter === item.label
                                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                        : "bg-slate-200/70 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                                        }`}
                                >
                                    {item.count}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Task loading and error states */}
            {taskStatus === "loading" && (
                <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" />
                    <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                        Loading your tasks...
                    </p>
                </div>
            )}

            {taskStatus === "failed" && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center dark:border-rose-900/60 dark:bg-rose-950/20">
                    <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
                        {taskError || "Failed to load tasks. Please try again."}
                    </p>

                    <button
                        type="button"
                        onClick={() => dispatch(fetchTasks())}
                        className="mt-4 cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Task list */}
            {taskStatus === "succeeded" && (
                <TaskList
                    filter={filter}
                    search={search}
                    onEdit={setEditingTask}
                    onClearFilters={() => {
                        setFilter("All");
                        setSearch("");
                    }}
                />
            )}
        </div>
    );
};

export default Tasks;