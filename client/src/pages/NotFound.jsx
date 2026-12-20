
import { Link } from "react-router-dom";
import { Bug, ArrowLeft } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-5">
      <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#111114] p-8 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
          <Bug size={26} />
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          404 Error
        </p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mt-3 text-sm text-zinc-500">
          The page you are looking for does not exist or may have been moved.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-5 py-3 text-sm font-semibold transition"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
