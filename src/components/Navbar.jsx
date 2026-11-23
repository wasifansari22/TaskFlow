import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router";
import { Bell, Menu, X, ChevronDown } from "lucide-react";
import { mainNavigation, secondaryNavigation } from "../constants/navigation";
import { selectUnreadNotificationCount } from "../features/notifications/notificationSelectors";
import { fetchNotificationsAsync, getNotificationOwnerKey } from "../features/notifications/notificationSlice";
import NotificationPanel from "../features/notifications/components/NotificationPanel";
import { logout } from "../features/auth/authSlice";
import { selectCurrentUser } from "../features/auth/authSelectors";

const navigation = [...mainNavigation, ...secondaryNavigation];

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const unreadCount = useSelector(selectUnreadNotificationCount);
    const currentUser = useSelector(selectCurrentUser);

    const ownerKey = useSelector((state) =>
        getNotificationOwnerKey(state.auth)
    );

    const notificationRef = useRef(null);
    const notificationButtonRef = useRef(null);
    const profileRef = useRef(null);
    const profileButtonRef = useRef(null);

    // Fetch notification when the authenticated user is available
    useEffect(() => {
        if (ownerKey) {
            dispatch(fetchNotificationsAsync(ownerKey));
        }
    }, [dispatch, ownerKey]);


    useEffect(() => {
        const handleClickOutside = (event) => {
            const clickedElement = event.target;

            if (!(clickedElement instanceof Element)) {
                return;
            }

            // Don't close the panel when interacting with a dialog,
            // such as the Clear All confirmation modal.
            if (clickedElement.closest('[role="dialog"]')) {
                return;
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(clickedElement)
            ) {
                setIsNotificationOpen(false);
            }

            if (
                profileRef.current &&
                !profileRef.current.contains(clickedElement)
            ) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleClickOutside);

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleClickOutside
            );
        };
    }, []);


    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key !== "Escape") return;

            if (isNotificationOpen) {
                setIsNotificationOpen(false);
                notificationButtonRef.current?.focus();
                return;
            }

            if (isProfileOpen) {
                setIsProfileOpen(false);
                profileButtonRef.current?.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isNotificationOpen, isProfileOpen]);

    const handleLogout = () => {
        dispatch(logout());
        setIsProfileOpen(false);
        navigate("/login", { replace: true });
    };

    useEffect(() => {
        document.body.style.overflow = isNotificationOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [isNotificationOpen]);

    return (
        <>
            <header className="relative z-40 flex h-19 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((previous) => !previous)}
                        className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
                        aria-label="Toggle navigation menu"
                        aria-expanded={isMenuOpen}
                    >
                        <span className="text-xl">
                            {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
                        </span>
                    </button>

                    <div>
                        <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            Workspace
                        </h2>
                        <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                            Personal workspace
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4">
                    <div ref={notificationRef} className="relative">
                        <button
                            ref={notificationButtonRef}
                            type="button"
                            onClick={() =>
                                setIsNotificationOpen((previous) => !previous)
                            }
                            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                            aria-label={
                                unreadCount > 0
                                    ? `Notifications, ${unreadCount} unread`
                                    : "Notifications"
                            }
                            aria-expanded={isNotificationOpen}
                            aria-haspopup="dialog"
                        >
                            <Bell size={20} />

                            {unreadCount > 0 && (
                                <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-indigo-600 px-1 text-[10px] font-bold text-white dark:border-slate-900">
                                    {unreadCount > 9 ? "9+" : unreadCount}
                                </span>
                            )}
                        </button>

                        {isNotificationOpen && (
                            <NotificationPanel
                                onClose={() => {
                                    setIsNotificationOpen(false);
                                    notificationButtonRef.current?.focus();
                                }}
                            />
                        )}
                    </div>

                    <div ref={profileRef} className="relative">
                        <button
                            ref={profileButtonRef}
                            type="button"
                            onClick={() =>
                                setIsProfileOpen((previous) => !previous)
                            }
                            className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-transparent p-1.5 transition-all hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/70"
                            aria-label="Open profile menu"
                            aria-expanded={isProfileOpen}
                            aria-haspopup="menu"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20">
                                {currentUser?.name
                                    ? currentUser.name
                                        .split(" ")
                                        .map((name) => name[0])
                                        .join("")
                                        .slice(0, 2)
                                        .toUpperCase()
                                    : "U"}
                            </div>

                            <div className="hidden text-left sm:block">
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                    {currentUser?.name || "User"}
                                </p>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Developer
                                </p>
                            </div>
                        </button>

                        {isProfileOpen && (
                            <div
                                role="menu"
                                className="absolute right-0 top-full z-50 mt-3 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30"
                            >
                                <div className="border-b border-slate-100 px-3 py-3 dark:border-slate-700">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                        {currentUser?.name || "User"}
                                    </p>

                                    <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                        {currentUser?.email || ""}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handleLogout}
                                    className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950 cursor-pointer"
                                >
                                    Log out
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="absolute inset-x-0 top-full z-40 border-b border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 lg:hidden">
                        <Link
                            to="/"
                            onClick={() => setIsMenuOpen(false)}
                            className="mb-4 flex items-center gap-3 rounded-lg px-2 py-2"
                            aria-label="Go to Dashboard"
                        >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-sm">
                                T
                            </div>

                            <div>
                                <p className="text-base font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-100">
                                    TaskFlow
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    Work smarter
                                </p>
                            </div>
                        </Link>

                        <nav className="space-y-1">
                            {navigation.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `block rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${isActive
                                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                                        }`
                                    }
                                >
                                    {item.name}
                                </NavLink>
                            ))}
                        </nav>
                    </div>
                )}
            </header>


        </>
    );
}

export default Navbar;