
import { useEffect, useState } from "react";
import {
  Bug,
  Clock3,
  CheckCircle2,
  Activity,
  Plus,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";

const statusStyles = {
  open: "bg-blue-500/10 text-blue-400",
  in_progress: "bg-amber-500/10 text-amber-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
  closed: "bg-zinc-500/10 text-zinc-400",
};

const formatStatus = (status) =>
  status.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const Dashboard = () => {
  const navigate = useNavigate();
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get("/bugs", {
          params: { limit: 100 },
        });

        setBugs(response.data.bugs || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      label: "Total Issues",
      value: bugs.length,
      icon: Bug,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },
    {
      label: "Open Issues",
      value: bugs.filter((bug) => bug.status === "open").length,
      icon: Clock3,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      label: "In Progress",
      value: bugs.filter((bug) => bug.status === "in_progress").length,
      icon: Activity,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      label: "Resolved",
      value: bugs.filter((bug) => bug.status === "resolved").length,
      icon: CheckCircle2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
  ];

  const recentBugs = [...bugs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-zinc-500 mb-2">Workspace overview</p>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-2">
            Monitor issues and keep your development work moving.
          </p>
        </div>

        <button
          onClick={() => navigate("/bugs/new")}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-3 text-sm font-semibold transition"
        >
          <Plus size={18} />
          Create issue
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, background }) => (
          <div
            key={label}
            className="rounded-xl border border-white/10 bg-[#111114] p-5"
          >
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-zinc-500">{label}</p>
              <div className={`rounded-lg p-2 ${background} ${color}`}>
                <Icon size={19} />
              </div>
            </div>
            <p className="text-3xl font-bold">
              {loading ? "—" : value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-white/10 bg-[#111114] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-semibold">Recent issues</h2>
            <p className="text-xs text-zinc-500 mt-1">
              Latest reported bugs
            </p>
          </div>

          <Link
            to="/bugs"
            className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300"
          >
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            Loading recent issues...
          </div>
        ) : recentBugs.length === 0 ? (
          <div className="p-10 text-center">
            <Bug size={32} className="mx-auto text-zinc-600 mb-3" />
            <h3 className="font-medium">No issues reported yet</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Create your first issue to get started.
            </p>
            <button
              onClick={() => navigate("/bugs/new")}
              className="mt-5 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-400"
            >
              Create your first issue
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {recentBugs.map((bug) => (
              <div
                key={bug._id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 hover:bg-white/[0.025]"
              >
                <div className="min-w-0">
                  <Link
                    to={`/bugs/${bug._id}`}
                    className="text-sm font-medium text-zinc-200 hover:text-indigo-400"
                  >
                    {bug.title}
                  </Link>
                  <p className="text-xs text-zinc-500 mt-1">
                    Reported by {bug.reportedBy?.name || "Unknown"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${statusStyles[bug.status]}`}
                  >
                    {formatStatus(bug.status)}
                  </span>
                  <span className="text-xs text-zinc-500 capitalize">
                    {bug.priority} priority
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
