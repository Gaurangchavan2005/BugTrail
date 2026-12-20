
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bug,
  LayoutDashboard,
  Plus,
  LogOut,
  UserRound,
  ChevronDown,
} from "lucide-react";
import useAuth from "../context/useAuth.js";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { label: "Overview", path: "/", icon: LayoutDashboard },
    { label: "All Issues", path: "/bugs", icon: Bug },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex">
      <aside className="hidden md:flex w-64 shrink-0 border-r border-white/10 bg-[#0d0d10] flex-col">
        <div className="h-20 px-6 flex items-center gap-3 border-b border-white/10">
          <div className="h-9 w-9 rounded-xl bg-indigo-500 flex items-center justify-center">
            <Bug size={21} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">BugTrail</h1>
            <p className="text-xs text-zinc-500">Issue management</p>
          </div>
        </div>

        <div className="p-4">
          <p className="text-[11px] uppercase tracking-widest text-zinc-600 font-semibold px-3 mb-3">
            Workspace
          </p>

          <nav className="space-y-1">
            {navItems.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                    isActive
                      ? "bg-indigo-500/15 text-indigo-300"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={() => navigate("/bugs/new")}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-2.5 text-sm font-semibold text-white transition"
          >
            <Plus size={17} />
            Create issue
          </button>
        </div>

        <div className="mt-auto p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center">
              <UserRound size={17} className="text-zinc-300" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">
                {user?.name}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {user?.email}
              </p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="text-zinc-500 hover:text-red-400 transition"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-2 md:hidden">
            <Bug size={21} className="text-indigo-400" />
            <span className="font-bold">BugTrail</span>
          </div>

          <div className="hidden md:block text-sm text-zinc-500">
            Workspace / <span className="text-zinc-300">Issues</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <span>{user?.name}</span>
            <ChevronDown size={15} />
            <button
              onClick={handleLogout}
              className="md:hidden ml-2 text-zinc-400 hover:text-red-400"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="p-5 md:p-8 max-w-[1500px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
