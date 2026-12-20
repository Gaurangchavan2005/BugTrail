
import { useCallback, useEffect, useState } from "react";
import { Search, Bug, RefreshCw, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

const statusStyles = {
  open: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  in_progress: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  closed: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

const priorityStyles = {
  low: "text-zinc-400",
  medium: "text-amber-400",
  high: "text-red-400",
};

const formatStatus = (status) =>
  status.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const Bugs = () => {
  const [bugs, setBugs] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBugs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit: 20 };

      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;

      const response = await api.get("/bugs", { params });
      setBugs(response.data.bugs || []);
      setTotal(response.data.total ?? (response.data.bugs?.length || 0));
      setTotalPages(Math.max(1, response.data.totalPages || 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bugs."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, page]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchBugs();
    }, 300);

    return () => clearTimeout(timeout);
  }, [fetchBugs]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-zinc-500 mb-2">
            Workspace / Issues
          </p>
          <h1 className="text-3xl font-bold">All Issues</h1>
          <p className="text-sm text-zinc-500 mt-2">
            Track, search and manage reported bugs.
          </p>
        </div>

        <Link
          to="/bugs/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-3 text-sm font-semibold transition"
        >
          <Plus size={18} />
          Create issue
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search issues by title..."
            className="w-full rounded-lg border border-white/10 bg-[#111114] pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-white/10 bg-[#111114] px-4 py-3 text-sm text-zinc-300 outline-none focus:border-indigo-500"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-white/10 bg-[#111114] px-4 py-3 text-sm text-zinc-300 outline-none focus:border-indigo-500"
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <button
          onClick={fetchBugs}
          title="Refresh issues"
          className="rounded-lg border border-white/10 bg-[#111114] px-4 py-3 text-zinc-400 hover:text-white"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-[#111114] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold">Issues</h2>

          <span className="text-xs text-zinc-500">
            {loading ? "Loading..." : `${total} issues found`}
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-zinc-500">
            Loading issues...
          </div>
        ) : bugs.length === 0 ? (
          <div className="p-12 text-center">
            <Bug size={32} className="mx-auto text-zinc-600 mb-3" />
            <h3 className="font-medium">No issues found</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Try changing your filters or create a new issue.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[780px]">
              <thead className="bg-white/[0.02] text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Issue</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Priority</th>
                  <th className="px-5 py-4 font-medium">Reported by</th>
                  <th className="px-5 py-4 font-medium">Assigned to</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {bugs.map((bug) => (
                  <tr
                    key={bug._id}
                    className="hover:bg-white/[0.025] transition"
                  >
                    <td className="px-5 py-4">
                      <Link
                        to={`/bugs/${bug._id}`}
                        className="font-medium text-zinc-200 hover:text-indigo-400"
                      >
                        {bug.title}
                      </Link>

                      <p className="text-xs text-zinc-500 mt-1 max-w-xs truncate">
                        {bug.description || "No description provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${
                          statusStyles[bug.status]
                        }`}
                      >
                        {formatStatus(bug.status)}
                      </span>
                    </td>

                    <td
                      className={`px-5 py-4 text-sm font-medium ${
                        priorityStyles[bug.priority]
                      }`}
                    >
                      {formatStatus(bug.priority)}
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-400">
                      {bug.reportedBy?.name || "Unknown"}
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-400">
                      {bug.assignedTo?.name || "Unassigned"}
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-500">
                      {formatDate(bug.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-5 py-4 text-sm">
            <span className="text-zinc-500">
              Page {page} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-zinc-300 hover:bg-white/5 disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                className="rounded-lg border border-white/10 px-3 py-1.5 text-zinc-300 hover:bg-white/5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bugs;
