
import { ListTodo, Search, SlidersHorizontal } from "lucide-react";
import { useSelector } from "react-redux";
import { selectAllTasks } from "../taskSelectors";
import TaskCard from "./TaskCard";

function TaskList({ filter, search, onEdit, onClearFilters }) {
    const tasks = useSelector(selectAllTasks);

    const searchTerm = search.trim().toLowerCase();

    const filteredTasks = tasks.filter((task) => {
        const matchesFilter = filter === "All" || task.status === filter;

        const matchesSearch =
            (task.title || "").toLowerCase().includes(searchTerm) ||
            (task.description || "").toLowerCase().includes(searchTerm);

        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        const hasTasks = tasks.length > 0;
        const hasActiveFilters = filter !== "All" || search.trim() !== "";

        return (
            <section className="rounded-2xl border border-slate-200/80 bg-white px-5 py-14 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-8">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {hasTasks ? (
                        <Search size={23} />
                    ) : (
                        <ListTodo size={23} />
                    )}
                </div>

                <h3 className="mt-5 text-base font-semibold text-slate-900 dark:text-white">
                    {hasTasks ? "No matching tasks" : "No tasks yet"}
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {hasTasks
                        ? "We couldn't find any tasks matching your current search or status filter. Try adjusting them."
                        : "Your task list is currently empty. Create your first task to start organizing your work."}
                </p>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
                    >
                        <SlidersHorizontal size={15} />
                        Clear search and filters
                    </button>
                )}
            </section>
        );
    }

    return (
        <section className="space-y-4">
            {/* Task cards */}
            <div className="space-y-3">
                {filteredTasks.map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={onEdit}
                    />
                ))}
            </div>
        </section>
    );
}

export default TaskList;
