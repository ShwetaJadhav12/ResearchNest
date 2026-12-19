import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Send,
  LoaderCircle,
  ShieldCheck,
  ExternalLink,
  Table2,
  Download,
  Copy,
  Headphones,
  Play,
  Pause,
  Square,
  FileCode2,
  Printer,
  StopCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

/* =========================================================
   1. STREAMING RAG CHAT + CLICKABLE PAGE CITATIONS
========================================================= */
export function StreamingRagPanel({ selectedPapers }) {
  const [question, setQuestion] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState([]);
  const [groundedness, setGroundedness] = useState(null);
  const abortRef = useRef(null);

  const handleStop = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      setStreaming(false);
    }
  };

  const handleAskStream = async (e) => {
    e.preventDefault();
    if (!question.trim()) return toast.error("Enter a research question.");
    if (selectedPapers.length === 0) return toast.error("Select at least 1 paper.");

    setStreaming(true);
    setAnswer("");
    setCitations([]);
    setGroundedness(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/ai/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          paperIds: selectedPapers.map((p) => p._id),
          question: question.trim(),
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() || "";

        for (const frame of frames) {
          const lines = frame.split("\n");
          let eventType = "message";
          let dataLine = "";
          for (const line of lines) {
            if (line.startsWith("event:")) eventType = line.slice(6).trim();
            if (line.startsWith("data:")) dataLine = line.slice(5).trim();
          }
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine);

          if (eventType === "meta") {
            setCitations(payload.citations || []);
            setGroundedness(payload.groundednessScore ?? null);
          } else if (eventType === "token") {
            setAnswer((prev) => prev + (payload.text || ""));
          } else if (eventType === "error") {
            toast.error(payload.message || "Streaming error");
          }
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        toast.error(err.message || "Failed to stream response.");
      }
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleAskStream} className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Ask Across Selected Papers (Live Streaming with Page Citations)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., How do the selected papers evaluate latency vs accuracy?"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
          />
          {streaming ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <StopCircle className="h-4 w-4" /> Stop
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Send className="h-4 w-4" /> Ask & Stream
            </button>
          )}
        </div>
      </form>

      {(answer || streaming || citations.length > 0) && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-violet-600" />
              Source-Backed Answer
              {streaming && (
                <LoaderCircle className="h-4 w-4 animate-spin text-violet-600" />
              )}
            </div>
            {citations.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified from {citations.length} source{citations.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
            {answer || (streaming ? "Retrieving chunks & streaming..." : "")}
          </div>

          {citations.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Retrieved Source Passages (Click to jump to page in Reader)
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {citations.map((c) => (
                  <Link
                    key={`${c.paperId}-${c.chunkIndex}`}
                    to={`/reader/${c.paperId}?page=${c.page}&highlight=${encodeURIComponent(
                      c.snippet.slice(0, 60)
                    )}`}
                    className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3 transition-all hover:border-violet-300 hover:bg-violet-50/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-violet-700">
                        [Source {c.index}] {c.paperTitle}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 shadow-xs">
                        p. {c.page} · {c.section}
                        <ExternalLink className="h-3 w-3 text-violet-500" />
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                      {c.snippet}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   2. STRUCTURED COMPARISON MATRIX + CSV / MARKDOWN EXPORT
========================================================= */
export function ComparisonMatrixPanel({ selectedPapers }) {
  const [loading, setLoading] = useState(false);
  const [matrix, setMatrix] = useState(null);

  const handleGenerate = async () => {
    if (selectedPapers.length < 2) {
      return toast.error("Select at least 2 papers to build a Comparison Matrix.");
    }
    setLoading(true);
    try {
      const { data } = await api.post("/api/ai/compare-matrix", {
        paperIds: selectedPapers.map((p) => p._id),
      });
      setMatrix(data.matrix);
      toast.success("Comparison Matrix generated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate matrix.");
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (!matrix?.rows?.length) return;
    const headers = ["Title", "Year", "Methodology", "Dataset", "Metrics", "Key Results", "Limitations"];
    const escape = (val) => `"${String(val || "").replace(/"/g, '""')}"`;
    const csvRows = [
      headers.join(","),
      ...matrix.rows.map((r) =>
        [r.title, r.year, r.methodology, r.dataset, r.metrics, r.keyResults, r.limitations]
          .map(escape)
          .join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "researchnest-comparison-matrix.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyMarkdown = () => {
    if (!matrix?.rows?.length) return;
    const header = "| Title | Year | Methodology | Dataset | Metrics | Key Results | Limitations |\n|---|---|---|---|---|---|---|";
    const body = matrix.rows
      .map(
        (r) =>
          `| ${r.title} | ${r.year} | ${r.methodology} | ${r.dataset} | ${r.metrics} | ${r.keyResults} | ${r.limitations} |`
      )
      .join("\n");
    navigator.clipboard.writeText(`${header}\n${body}`);
    toast.success("Markdown table copied!");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Structured Literature Comparison Matrix
          </h3>
          <p className="text-xs text-slate-500">
            Extracts Methodology, Datasets, Metrics, Results & Limitations into a structured table.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Table2 className="h-4 w-4" />
          )}
          Generate Matrix ({selectedPapers.length} papers)
        </button>
      </div>

      {matrix && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {matrix.summary && (
            <p className="rounded-xl bg-violet-50/70 p-3 text-xs leading-relaxed text-violet-950">
              {matrix.summary}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              onClick={copyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-3.5 w-3.5" /> Copy Markdown
            </button>
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-bold">Paper</th>
                  <th className="p-2.5 font-bold">Year</th>
                  <th className="p-2.5 font-bold">Methodology</th>
                  <th className="p-2.5 font-bold">Dataset</th>
                  <th className="p-2.5 font-bold">Metrics</th>
                  <th className="p-2.5 font-bold">Key Results</th>
                  <th className="p-2.5 font-bold">Limitations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(matrix.rows || []).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="p-2.5 font-semibold text-slate-900">{row.title}</td>
                    <td className="p-2.5 text-slate-600">{row.year}</td>
                    <td className="p-2.5 text-slate-700">{row.methodology}</td>
                    <td className="p-2.5 text-slate-700">{row.dataset}</td>
                    <td className="p-2.5 text-slate-700">{row.metrics}</td>
                    <td className="p-2.5 text-slate-700">{row.keyResults}</td>
                    <td className="p-2.5 text-slate-600">{row.limitations}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   3. NOTEBOOKLM-STYLE AUDIO BRIEF (2-SPEAKER PODCAST)
========================================================= */
export function AudioBriefPanel({ selectedPapers }) {
  const [loading, setLoading] = useState(false);
  const [brief, setBrief] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [activeTurn, setActiveTurn] = useState(-1);
  const [speed, setSpeed] = useState(1.05);
  const stopFlagRef = useRef(false);

  useEffect(() => {
    return () => {
      stopFlagRef.current = true;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const handleGenerate = async () => {
    if (selectedPapers.length === 0) return toast.error("Select at least 1 paper.");
    setLoading(true);
    stopPlayback();
    try {
      const { data } = await api.post("/api/ai/audio-brief", {
        paperIds: selectedPapers.map((p) => p._id),
      });
      setBrief(data.brief);
      toast.success("Audio Brief script ready!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate Audio Brief.");
    } finally {
      setLoading(false);
    }
  };

  const stopPlayback = () => {
    stopFlagRef.current = true;
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setActiveTurn(-1);
  };

  const playTurns = (startIndex = 0) => {
    if (!brief?.turns?.length) return;
    if (!("speechSynthesis" in window)) {
      return toast.error("Web Speech API is not supported in this browser.");
    }
    stopFlagRef.current = false;
    window.speechSynthesis.cancel();
    setPlaying(true);

    const voices = window.speechSynthesis.getVoices();
    const speakNext = (idx) => {
      if (stopFlagRef.current || idx >= brief.turns.length) {
        setPlaying(false);
        setActiveTurn(-1);
        return;
      }
      setActiveTurn(idx);
      const turn = brief.turns[idx];
      const utter = new SpeechSynthesisUtterance(turn.text);
      utter.rate = speed;
      utter.pitch = turn.speaker === "Host" ? 1.08 : 0.94;
      if (voices.length > 1) {
        utter.voice = turn.speaker === "Host" ? voices[0] : voices[1];
      }
      utter.onend = () => speakNext(idx + 1);
      utter.onerror = () => speakNext(idx + 1);
      window.speechSynthesis.speak(utter);
    };

    speakNext(startIndex);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Audio Brief (2-Speaker Research Podcast)
          </h3>
          <p className="text-xs text-slate-500">
            Generates a conversational Host & Researcher overview with live browser playback.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Headphones className="h-4 w-4" />
          )}
          Generate Audio Brief
        </button>
      </div>

      {brief && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">{brief.title}</h4>
              <p className="text-xs text-slate-500">
                {(brief.turns || []).length} dialogue turns · Dual-voice synthesis
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value={0.9}>0.9x</option>
                <option value={1.05}>1.0x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </select>
              {playing ? (
                <button
                  onClick={stopPlayback}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <Square className="h-3.5 w-3.5" /> Stop
                </button>
              ) : (
                <button
                  onClick={() => playTurns(0)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Play className="h-3.5 w-3.5" /> Play Podcast
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
            {(brief.turns || []).map((t, idx) => (
              <button
                key={idx}
                onClick={() => playTurns(idx)}
                className={`block w-full rounded-xl border p-3 text-left transition-all ${
                  activeTurn === idx
                    ? "border-violet-400 bg-violet-50 shadow-xs"
                    : "border-slate-100 bg-slate-50/60 hover:bg-slate-100/70"
                }`}
              >
                <span
                  className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                    t.speaker === "Host"
                      ? "bg-sky-100 text-sky-800"
                      : "bg-purple-100 text-purple-800"
                  }`}
                >
                  {t.speaker}
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-800">{t.text}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   4. SPLIT-PANE ACADEMIC PAPER STUDIO (.TEX + .BIB EXPORT)
========================================================= */
export function PaperStudioPanel({ selectedPapers }) {
  const [title, setTitle] = useState("A Comparative Study of Modern Research Approaches");
  const [authors, setAuthors] = useState("ResearchNest Author");
  const [content, setContent] = useState(
    `\\section{Abstract}\nThis paper synthesizes key methodologies, datasets, and open research gaps across the selected literature.\n\n\\section{Introduction}\nRecent advances have transformed empirical benchmarks, yet reproducibility and domain generalization remain open challenges.\n\n\\section{Methodology}\nWe evaluate each architecture across standardized metrics and latency budgets.\n\n\\section{Conclusion}\nOur analysis highlights concrete directions for future work.`
  );
  const [generating, setGenerating] = useState(false);

  const bibtex = selectedPapers
    .map((p, i) => {
      const key = `ref${i + 1}`;
      return `@article{${key},\n  title={${p.title || p.filename}},\n  author={${(p.authors || ["Unknown"]).join(" and ")}},\n  journal={${p.journal || "ResearchNest Repository"}},\n  year={${p.year || new Date().getFullYear()}}\n}`;
    })
    .join("\n\n");

  const handleAutoDraft = async () => {
    if (selectedPapers.length === 0) return toast.error("Select at least 1 paper.");
    setGenerating(true);
    try {
      const { data } = await api.post("/api/ai/paper-writer", {
        paperIds: selectedPapers.map((p) => p._id),
        section: "Full Paper / Survey",
        citationStyle: "IEEE",
        topic: title,
      });
      const writing = data?.writing || data?.result || data || {};
      let drafted = "";

      if (typeof writing === "string") {
        drafted = writing;
      } else if (Array.isArray(writing.sections) && writing.sections.length > 0) {
        drafted = writing.sections
          .map((sec) => `\\section{${sec.heading || "Section"}}\n${sec.body || sec.content || ""}`)
          .join("\n\n");
      } else if (typeof writing.content === "string" && writing.content.trim()) {
        drafted = writing.content;
      }

      if (!drafted) {
        throw new Error("No draft content returned from AI.");
      }

      if (writing.title) setTitle(writing.title);
      setContent(drafted);
      toast.success("Draft loaded into Paper Studio!");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to auto-draft paper.");
    } finally {
      setGenerating(false);
    }
  };

  const downloadFile = (filename, text) => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fullLatex = `\\documentclass[conference]{IEEEtran}\n\\title{${title}}\n\\author{\\IEEEauthorblockN{${authors}}}\n\\begin{document}\n\\maketitle\n\n${content}\n\n\\bibliographystyle{IEEEtran}\n\\bibliography{references}\n\\end{document}\n`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Academic Paper Studio (Overleaf-Style Split Editor)
          </h3>
          <p className="text-xs text-slate-500">
            Edit LaTeX/Markdown on the left, inspect live two-column IEEE preview on the right, and export .tex + .bib.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleAutoDraft}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {generating ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            Auto-Draft Paper
          </button>
          <button
            onClick={() => downloadFile("paper.tex", fullLatex)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileCode2 className="h-3.5 w-3.5" /> Export .tex
          </button>
          <button
            onClick={() => downloadFile("references.bib", bibtex || "% No papers selected")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export .bib
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
            placeholder="Paper Title"
          />
          <input
            type="text"
            value={authors}
            onChange={(e) => setAuthors(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
            placeholder="Authors"
          />
          <textarea
            rows={15}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-emerald-300 focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 border-b border-slate-200 pb-3 text-center">
            <h4 className="font-serif text-lg font-bold text-slate-900">{title}</h4>
            <p className="mt-1 font-serif text-xs italic text-slate-600">{authors}</p>
          </div>
          <div className="columns-1 gap-6 font-serif text-xs leading-relaxed text-slate-800 sm:columns-2">
            {String(content || "").split(/\n\n+/).map((block, idx) => {
              const secMatch = block.match(/\\section\{([^}]+)\}/);
              if (secMatch) {
                const rest = block.replace(/\\section\{[^}]+\}\s*/, "");
                return (
                  <div key={idx} className="mb-3 break-inside-avoid">
                    <h5 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-900">
                      {secMatch[1]}
                    </h5>
                    <p className="whitespace-pre-wrap">{rest}</p>
                  </div>
                );
              }
              return (
                <p key={idx} className="mb-3 whitespace-pre-wrap">
                  {block}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
