import { ArrowLeft, Compass, Home } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

function NotFoundPage({
  homeTo = "/",
  homeLabel = "Back to Home",
  title = "Page not found",
  description = "The page you are looking for does not exist or may have been moved.",
  compact = false,
}) {
  const navigate = useNavigate();

  return (
    <div
      className={`flex w-full items-center justify-center px-6 ${
        compact ? "min-h-[60vh] py-12" : "min-h-screen bg-[#F7F8FA] py-20"
      }`}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#FFF0F1] text-[#E52D43]">
          <Compass size={28} />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#E52D43]">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#191919]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#667085]">{description}</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#EAECF0] bg-white px-4 text-sm font-semibold text-[#191919] transition hover:border-[#191919]"
          >
            <ArrowLeft size={15} />
            Go Back
          </button>
          <Link
            to={homeTo}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
          >
            <Home size={15} />
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
