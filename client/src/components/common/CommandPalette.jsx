import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Sparkles,
  FileText,
  FolderKanban,
  Compass,
  Network,
  Table2,
  Headphones,
  FileCode2,
  Settings,
  LayoutDashboard,
  X,
  ArrowRight,
  Command,
} from "lucide-react";
import api from "../../api/axios";

const QUICK_ACTIONS = [
  {
    id: "act-rag",
    label: "Live Citation Chat",
    hint: "Streaming Q&A with page citations",
    path: "/research?tool=stream_rag",
    icon: Sparkles,
    category: "Research Tools",
  },
  {
    id: "act-matrix",
    label: "Generate Comparison Matrix",
    hint: "Structured Table & CSV Export",
    path: "/research?tool=compare_matrix",
    icon: Table2,
    category: "Research Tools",
  },
  {
    id: "act-audio",
    label: "Play Audio Brief",
    hint: "2-Speaker Research Podcast",
    path: "/research?tool=audio_brief",
    icon: Headphones,
    category: "Research Tools",
  },
  {
    id: "act-studio",
    label: "Open Paper Studio (LaTeX)",
    hint: "Split-pane .tex & .bib export",
    path: "/research?tool=paper_studio",
    icon: FileCode2,
    category: "Research Tools",
  },
  {
    id: "nav-dash",
    label: "Dashboard",
    hint: "Overview & Telemetry",
    path: "/dashboard",
    icon: LayoutDashboard,
    category: "Navigation",
  },
  {
    id: "nav-projects",
    label: "Workspaces & Projects",
    hint: "Manage team workspaces",
    path: "/projects",
    icon: FolderKanban,
    category: "Navigation",
  },
  {
    id: "nav-discovery",
    label: "Research Discovery",
    hint: "Search live academic papers",
    path: "/discovery",
    icon: Compass,
    category: "Navigation",
  },
  {
    id: "nav-graph",
    label: "Research Horizon",
    hint: "Matrix, Insights & Method Evolution",
    path: "/research-horizon",
    icon: Network,
    category: "Navigation",
  },
  {
    id: "nav-settings",
    label: "Settings",
    hint: "Appearance & preferences",
    path: "/settings",
    icon: Settings,
    category: "Navigation",
  },
];

export default function CommandPalette() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    Promise.all([
      api.get("/api/papers").catch(() => ({ data: { papers: [] } })),
      api.get("/api/workspaces").catch(() => ({ data: { workspaces: [] } })),
    ]).then(([pRes, wRes]) => {
      setPapers(pRes.data?.papers || []);
      setWorkspaces(wRes.data?.workspaces || []);
    });
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const paperItems = papers.slice(0, 20).map((p) => ({
      id: `paper-${p._id}`,
      label: p.title || p.filename || "Untitled Paper",
      hint: p.topic || (p.year ? `${p.year}` : "Paper"),
      path: `/reader/${p._id}`,
      icon: FileText,
      category: "Papers",
    }));

    const wsItems = workspaces.slice(0, 12).map((w) => ({
      id: `ws-${w._id}`,
      label: w.name,
      hint: w.topic || "Workspace",
      path: `/workspaces/${w._id}`,
      icon: FolderKanban,
      category: "Workspaces",
    }));

    const combined = [...QUICK_ACTIONS, ...paperItems, ...wsItems];
    if (!q) return combined.slice(0, 14);
    return combined
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.hint.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [query, papers, workspaces]);

  const handleSelect = (item) => {
    if (!item) return;
    setOpen(false);
    navigate(item.path);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, items.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + items.length) % Math.max(1, items.length));
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      handleSelect(items[activeIndex]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-900/50 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
          <Search className="h-5 w-5 text-violet-600" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search papers, workspaces, or AI tools (e.g., Citations, Matrix, Studio)..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching papers, workspaces, or commands found.
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? "bg-violet-50 text-violet-900"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? "bg-violet-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{item.label}</p>
                      <p className="truncate text-xs text-slate-500">
                        {item.category} · {item.hint}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? "text-violet-600" : "text-slate-300"
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
          <div className="flex items-center gap-1 font-medium text-slate-600">
            <Command className="h-3 w-3" />K
          </div>
        </div>
      </div>
    </div>
  );
}
