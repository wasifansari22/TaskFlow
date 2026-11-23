import { Link, NavLink } from "react-router";
import { mainNavigation, secondaryNavigation } from "../constants/navigation";

const Sidebar = () => {
    const getNavLinkClass = ({ isActive }) =>
        `group flex items-center rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${isActive
            ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-indigo-500/10 dark:text-indigo-300"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100"
        }`;

    return (
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 lg:flex">
            {/* Brand */}
            <Link
                to="/"
                className="flex h-19 shrink-0 items-center border-b border-slate-200/80 px-6 dark:border-slate-800"
                aria-label="Go to Dashboard"
            >
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-600/20">
                        T
                    </div>

                    <div>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                            TaskFlow
                        </h1>
                        <p className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
                            WORK SMARTER
                        </p>
                    </div>
                </div>
            </Link>

            {/* Navigation */}
            <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
                <div>
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                        Workspace
                    </p>

                    <div className="space-y-1.5">
                        {mainNavigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={getNavLinkClass}
                            >
                                {item.name}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <div>
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                        Preferences
                    </p>

                    <div className="space-y-1.5">
                        {secondaryNavigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={getNavLinkClass}
                            >
                                {item.name}
                            </NavLink>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Sidebar Footer */}
            <div className="shrink-0 border-t border-slate-200/80 p-4 dark:border-slate-800">
                <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Stay productive
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Stay organized. Get things done.
                    </p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;