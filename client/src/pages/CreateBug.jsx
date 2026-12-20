
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Bug, LoaderCircle } from "lucide-react";
import api from "../services/api.js";

const CreateBug = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Please enter a bug title.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/bugs", {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
      });

      navigate(`/bugs/${response.data.bug._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create the bug."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        to="/bugs"
        className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-white mb-7"
      >
        <ArrowLeft size={16} />
        Back to issues
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
            <Bug size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Create an issue</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Report a bug for your team to investigate.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-white/10 bg-[#111114] p-6 md:p-8 space-y-6"
      >
        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Issue title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            maxLength={150}
            value={form.title}
            onChange={handleChange}
            placeholder="E.g. Login button not responding"
            className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
          <p className="text-xs text-zinc-600 mt-2">
            Maximum 150 characters.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Description
          </label>
          <textarea
            name="description"
            rows={6}
            maxLength={5000}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the issue, steps to reproduce it, and expected behaviour..."
            className="w-full resize-y rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Priority
          </label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-white/10 pt-6">
          <Link
            to="/bugs"
            className="rounded-lg border border-white/10 px-5 py-3 text-center text-sm text-zinc-300 hover:bg-white/5"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 px-5 py-3 text-sm font-semibold transition"
          >
            {loading && <LoaderCircle size={17} className="animate-spin" />}
            {loading ? "Creating..." : "Create issue"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBug;
