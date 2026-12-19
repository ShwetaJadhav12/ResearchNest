import { useEffect, useState } from "react";
import { Activity, Cpu, ShieldCheck, Zap, Clock } from "lucide-react";
import api from "../../api/axios";

export default function AITelemetryWidget() {
  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/ai/telemetry")
      .then(({ data }) => {
        if (data?.success) setTelemetry(data.telemetry);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !telemetry) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              AI Engine Observability & RAG Telemetry
            </h3>
            <p className="text-xs text-slate-500">
              Live Gemini latency, token estimates, and citation groundedness
            </p>
          </div>
        </div>
        <a
          href={`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/docs`}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          OpenAPI / Swagger Docs ↗
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Zap className="h-3.5 w-3.5 text-amber-500" /> AI Calls
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {telemetry.totalRequests}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-sky-500" /> Avg Latency
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {telemetry.avgLatencyMs} ms
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Groundedness
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {telemetry.avgGroundedness !== null ? `${telemetry.avgGroundedness}%` : "—"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Cpu className="h-3.5 w-3.5 text-violet-600" /> Est. Tokens
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {telemetry.totalTokensEstimate.toLocaleString()}
          </p>
        </div>
      </div>
    </section>
  );
}
