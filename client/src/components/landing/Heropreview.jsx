import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Search, Sparkles, FileText, Check, FolderOpen } from "lucide-react";

export default function HeroPreview() {
  return (
    <div className="rn-preview-wrap">
      <div className="rn-preview" aria-label="Illustrative research workspace preview">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <span className="flex items-center gap-2 text-sm font-bold"><span className="rn-mini-logo">R</span>My research space</span>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-500">Preview</span>
        </div>
        <div className="flex">
          <div className="hidden w-12 shrink-0 flex-col items-center gap-6 border-r border-slate-200 py-6 text-slate-400 sm:flex" aria-hidden="true">
            <FolderOpen size={17} /><BookOpen size={17} /><Sparkles size={17} />
          </div>
          <div className="min-w-0 flex-1 p-5 sm:p-6">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-slate-500"><span>Your library</span><span>01 / 03</span></div>
            <h2 className="mt-3 font-serif text-2xl text-slate-900">A new perspective awaits.</h2>
            <Link to="/discovery" className="mt-5 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500"><Search size={14} />Find your next great read<ArrowUpRight size={14} className="ml-auto" /></Link>
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-primary"><FileText size={14} />MACHINE LEARNING<span className="ml-auto text-slate-400">2017</span></div>
              <h3 className="mt-3 font-serif text-xl leading-snug">Attention Is All You Need</h3>
              <p className="mt-1 text-[11px] text-slate-500">Vaswani et al. · NeurIPS</p>
              <p className="mt-4 border-l-2 border-primary/40 pl-3 text-xs leading-6 text-slate-600">A new architecture built entirely on attention mechanisms, opening a new chapter in sequence modeling.</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[10px] text-primary"><span className="flex items-center gap-1"><Check size={12} />Example saved paper</span><Link to="/dashboard" className="flex items-center gap-1 font-bold">Explore library<ArrowUpRight size={12} /></Link></div>
            </div>
            <div className="rn-insight mt-4 flex gap-3 rounded-xl p-4"><Sparkles size={17} className="mt-0.5 shrink-0 text-primary" /><div><p className="text-xs font-bold text-primary">Make room for the next question.</p><p className="mt-1 text-[11px] leading-5 text-slate-600">Let AI help you explore methods, uncover connections, and find what comes next.</p></div></div>
          </div>
        </div>
      </div>
      <div className="rn-preview-caption"><span />Less searching. More understanding.</div>
    </div>
  );
}
