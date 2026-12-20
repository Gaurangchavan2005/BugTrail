
import { useEffect, useState } from "react";
import { UserRound, LoaderCircle, Save } from "lucide-react";
import api from "../services/api.js";

const AssignmentPanel = ({ bug, canManage, onUpdated }) => {
  const [users, setUsers] = useState([]);
  const [assignedTo, setAssignedTo] = useState(
    bug.assignedTo?._id || ""
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const fetchUsers = async () => {
      try {
        const response = await api.get("/users");

        if (active) {
          setUsers(response.data.users || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load users."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchUsers();

    return () => {
      active = false;
    };
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const response = await api.put(`/bugs/${bug._id}`, {
        assignedTo: assignedTo || null,
      });

      const updatedBug = response.data.bug;
      await onUpdated(updatedBug);
      setAssignedTo(updatedBug.assignedTo?._id || "");
      setSuccess("Assignment updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update assignment."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border-t border-white/10 pt-5">
      <p className="text-xs text-zinc-500 mb-2">Assign issue to</p>

      {loading ? (
        <p className="text-xs text-zinc-500">Loading users...</p>
      ) : (
        <form onSubmit={handleAssign} className="space-y-3">
          <div className="flex items-center gap-2">
            <UserRound size={16} className="text-zinc-500 shrink-0" />

            <select
              value={assignedTo}
              disabled={!canManage || saving}
              onChange={(e) => {
                setAssignedTo(e.target.value);
                setError("");
                setSuccess("");
              }}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm outline-none focus:border-indigo-500 disabled:opacity-70"
            >
              <option value="">Unassigned</option>

              {users.map((person) => (
                <option key={person._id} value={person._id}>
                  {person.name} ({person.role})
                </option>
              ))}
            </select>
          </div>

          {canManage && (
            <button
              type="submit"
              disabled={saving || assignedTo === (bug.assignedTo?._id || "")}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 px-3 py-2 text-xs font-semibold"
            >
              {saving ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              {saving ? "Saving..." : "Save assignment"}
            </button>
          )}

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          {success && (
            <p className="text-xs text-emerald-400">{success}</p>
          )}
        </form>
      )}
    </div>
  );
};

export default AssignmentPanel;
