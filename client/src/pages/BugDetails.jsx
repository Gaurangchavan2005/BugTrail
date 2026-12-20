
import { useEffect, useState } from "react";
import AssignmentPanel from "../components/AssignmentPanel.jsx";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bug,
  CalendarDays,
  UserRound,
  Trash2,
  Save,
  LoaderCircle,
  AlertCircle,
  MessageSquare,
  Send,
  Clock,
} from "lucide-react";
import api from "../services/api.js";
import useAuth from "../context/useAuth.js";

const statusStyles = {
  open: "bg-blue-500/10 text-blue-400",
  in_progress: "bg-amber-500/10 text-amber-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
  closed: "bg-zinc-500/10 text-zinc-400",
};

const formatStatus = (value = "") =>
  value.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Unknown date";
  return new Date(date).toLocaleString("en-IN");
};

const formatActivity = (activity) => {
  const name = activity.user?.name || "Someone";

  switch (activity.action) {
    case "created":
      return `${name} created this issue`;
    case "status_changed":
      return `${name} changed the issue status`;
    case "assigned":
      return `${name} updated the issue assignment`;
    case "commented":
      return `${name} added a comment`;
    default:
      return `${name} updated this issue`;
  }
};

const BugDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bug, setBug] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "open",
    priority: "medium",
  });

  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [commentText, setCommentText] = useState("");

  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [commentError, setCommentError] = useState("");

  // Fetch issue details
  useEffect(() => {
    let active = true;

    const loadBug = async () => {
      try {
        const response = await api.get(`/bugs/${id}`);

        if (!active) return;

        const data = response.data.bug;

        setBug(data);
        setForm({
          title: data.title || "",
          description: data.description || "",
          status: data.status || "open",
          priority: data.priority || "medium",
        });

        setError("");
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message || "Unable to load this issue."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBug();

    return () => {
      active = false;
    };
  }, [id]);

  // Fetch comments
  useEffect(() => {
    let active = true;

    const loadComments = async () => {
      try {
        const response = await api.get(`/bugs/${id}/comments`);

        if (active) {
          setComments(response.data.comments || []);
        }
      } catch (err) {
        if (active) {
          setCommentError(
            err.response?.data?.message || "Unable to load comments."
          );
        }
      } finally {
        if (active) setCommentsLoading(false);
      }
    };

    loadComments();

    return () => {
      active = false;
    };
  }, [id]);

  // Fetch activity history
  useEffect(() => {
    let active = true;

    const loadActivity = async () => {
      try {
        const response = await api.get(`/bugs/${id}/activity`);

        if (active) {
          setActivities(response.data.activities || []);
        }
      } catch (err) {
        if (active) {
          console.error(
            "Unable to load activity:",
            err.response?.data?.message || err.message
          );
        }
      } finally {
        if (active) setActivityLoading(false);
      }
    };

    loadActivity();

    return () => {
      active = false;
    };
  }, [id]);

  const canManage =
    bug &&
    (bug.reportedBy?._id === user?.id || user?.role === "admin");

  // Save issue changes
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Issue title is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(`/bugs/${id}`, {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
      });

      const updatedBug = response.data.bug;

      setBug(updatedBug);
      setForm({
        title: updatedBug.title,
        description: updatedBug.description || "",
        status: updatedBug.status,
        priority: updatedBug.priority,
      });

      setMessage("Issue updated successfully.");

      // Refresh activity after an update
      const activityResponse = await api.get(`/bugs/${id}/activity`);
      setActivities(activityResponse.data.activities || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update issue."
      );
    } finally {
      setSaving(false);
    }
  };

  // Refresh issue and activity after assignment update
  const handleAssigned = async (updatedBug) => {
    setBug(updatedBug);

    try {
      const activityResponse = await api.get(`/bugs/${id}/activity`);
      setActivities(activityResponse.data.activities || []);
    } catch (err) {
      console.error(
        "Unable to refresh activity:",
        err.response?.data?.message || err.message
      );
    }
  };

  // Delete issue
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this issue? Its comments and activity history will also be deleted."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/bugs/${id}`);
      navigate("/bugs");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete issue."
      );
      setDeleting(false);
    }
  };

  // Submit a new comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setCommentError("");

    if (!commentText.trim()) {
      setCommentError("Please enter a comment.");
      return;
    }

    try {
      setCommentSubmitting(true);

      await api.post(`/bugs/${id}/comments`, {
        text: commentText.trim(),
      });

      setCommentText("");

      // Refresh comments and activity
      const [commentResponse, activityResponse] = await Promise.all([
        api.get(`/bugs/${id}/comments`),
        api.get(`/bugs/${id}/activity`),
      ]);

      setComments(commentResponse.data.comments || []);
      setActivities(activityResponse.data.activities || []);
    } catch (err) {
      setCommentError(
        err.response?.data?.message || "Unable to post comment."
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-zinc-500">
        Loading issue details...
      </div>
    );
  }

  if (!bug) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-xl border border-white/10 bg-[#111114] p-8 text-center">
          <AlertCircle size={30} className="mx-auto text-red-400 mb-3" />
          <h2 className="font-semibold">Unable to open issue</h2>

          <p className="text-sm text-zinc-500 mt-2">
            {error || "Issue not found."}
          </p>

          <Link
            to="/bugs"
            className="inline-block mt-5 text-sm text-indigo-400 hover:text-indigo-300"
          >
            Back to issues
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        to="/bugs"
        className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-white mb-7"
      >
        <ArrowLeft size={16} />
        Back to issues
      </Link>

      {/* Issue header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 mb-3">
            <Bug size={19} />
            <span className="text-xs uppercase tracking-wider font-semibold">
              Issue details
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold break-words">
            {bug.title}
          </h1>

          <p className="text-xs text-zinc-500 mt-3">
            Issue ID: {bug._id}
          </p>
        </div>

        <span
          className={`self-start rounded-full px-3 py-1.5 text-xs font-medium ${
            statusStyles[bug.status] || statusStyles.open
          }`}
        >
          {formatStatus(bug.status)}
        </span>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main issue information */}
        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-[#111114] p-6">
          <h2 className="font-semibold mb-5">Issue information</h2>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Title
              </label>

              <input
                value={form.title}
                disabled={!canManage}
                maxLength={150}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500 disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Description
              </label>

              <textarea
                rows={7}
                value={form.description}
                disabled={!canManage}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full resize-y rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500 disabled:opacity-70"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Status
                </label>

                <select
                  value={form.status}
                  disabled={!canManage}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500 disabled:opacity-70"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Priority
                </label>

                <select
                  value={form.priority}
                  disabled={!canManage}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500 disabled:opacity-70"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {canManage && (
              <div className="flex flex-col sm:flex-row gap-3 border-t border-white/10 pt-5">
                <button
                  type="submit"
                  disabled={saving || deleting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 px-5 py-3 text-sm font-semibold"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Saving..." : "Save changes"}
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving || deleting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 disabled:opacity-50 px-5 py-3 text-sm"
                >
                  <Trash2 size={17} />
                  {deleting ? "Deleting..." : "Delete issue"}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Issue metadata */}
        <aside className="rounded-xl border border-white/10 bg-[#111114] p-6 h-fit space-y-5">
          <h2 className="font-semibold">Issue metadata</h2>

          <div>
            <p className="text-xs text-zinc-500 mb-2">Reported by</p>
            <div className="flex items-center gap-2 text-sm text-zinc-300">
              <UserRound size={16} className="text-zinc-500" />
              {bug.reportedBy?.name || "Unknown"}
            </div>
          </div>

          <div>
            <p className="text-xs text-zinc-500 mb-2">Assigned to</p>
            <div className="flex items-center gap-2 text-sm text-zinc-300">
              <UserRound size={16} className="text-zinc-500" />
              {bug.assignedTo?.name || "Unassigned"}
            </div>
          </div>

          <AssignmentPanel
            key={bug._id}
            bug={bug}
            canManage={canManage}
            onUpdated={handleAssigned}
          />

          <div>
            <p className="text-xs text-zinc-500 mb-2">Created</p>
            <div className="flex items-center gap-2 text-sm text-zinc-300">
              <CalendarDays size={16} className="text-zinc-500" />
              {formatDate(bug.createdAt)}
            </div>
          </div>

          <div>
            <p className="text-xs text-zinc-500 mb-2">Last updated</p>
            <div className="flex items-center gap-2 text-sm text-zinc-300">
              <CalendarDays size={16} className="text-zinc-500" />
              {formatDate(bug.updatedAt)}
            </div>
          </div>

          {!canManage && (
            <p className="border-t border-white/10 pt-4 text-xs text-zinc-500">
              Only the issue reporter or an administrator can edit or delete this issue.
            </p>
          )}
        </aside>
      </div>

      {/* Comments section */}
      <section className="mt-6 rounded-xl border border-white/10 bg-[#111114] p-6">
        <div className="flex items-center gap-2 mb-5">
          <MessageSquare size={19} className="text-indigo-400" />
          <h2 className="font-semibold">Discussion</h2>
          <span className="text-xs text-zinc-500">
            ({comments.length})
          </span>
        </div>

        <form onSubmit={handleCommentSubmit} className="space-y-3">
          <textarea
            rows={3}
            value={commentText}
            maxLength={2000}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment or share an update..."
            className="w-full resize-y rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500 placeholder:text-zinc-600"
          />

          {commentError && (
            <p className="text-xs text-red-400">{commentError}</p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={commentSubmitting || !commentText.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold"
            >
              {commentSubmitting ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              {commentSubmitting ? "Posting..." : "Post comment"}
            </button>
          </div>
        </form>

        <div className="border-t border-white/10 mt-6 pt-5 space-y-5">
          {commentsLoading ? (
            <p className="text-sm text-zinc-500">Loading comments...</p>
          ) : comments.length === 0 ? (
            <div className="py-5 text-center">
              <MessageSquare
                size={25}
                className="mx-auto text-zinc-600 mb-2"
              />
              <p className="text-sm text-zinc-400">No comments yet.</p>
              <p className="text-xs text-zinc-600 mt-1">
                Start the discussion by adding a comment.
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="flex gap-3">
                <div className="h-9 w-9 shrink-0 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-sm font-semibold">
                  {(comment.author?.name || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-zinc-200">
                      {comment.author?.name || "Unknown user"}
                    </span>
                    <span className="text-xs text-zinc-600">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-zinc-400 whitespace-pre-wrap break-words">
                    {comment.text}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Activity history */}
      <section className="mt-6 rounded-xl border border-white/10 bg-[#111114] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Clock size={19} className="text-indigo-400" />
          <h2 className="font-semibold">Activity history</h2>
        </div>

        {activityLoading ? (
          <p className="text-sm text-zinc-500">Loading activity...</p>
        ) : activities.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No activity has been recorded yet.
          </p>
        ) : (
          <div className="space-y-5">
            {activities.map((activity) => (
              <div key={activity._id} className="flex gap-3">
                <div className="mt-1 h-7 w-7 shrink-0 rounded-full bg-white/5 flex items-center justify-center">
                  <Clock size={13} className="text-zinc-400" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-zinc-300">
                    {formatActivity(activity)}
                  </p>

                  {activity.details && (
                    <p className="text-xs text-zinc-500 mt-1 break-words">
                      {activity.details}
                    </p>
                  )}

                  <p className="text-xs text-zinc-600 mt-1">
                    {formatDate(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default BugDetails;
