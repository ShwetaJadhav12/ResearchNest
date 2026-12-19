import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Brain,
  Users,
  Compass,
  FileText,
  Target,
  Quote,
} from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/landing/Footer";

export default function About() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const coreValues = [
    {
      icon: Brain,
      title: "AI-Powered Intelligence",
      description: "We leverage advanced Language Models to synthesize complex research, making discovery 10x faster for academics worldwide.",
      color: "text-violet-600",
      bg: "bg-violet-100",
    },
    {
      icon: Users,
      title: "Collaborative Science",
      description: "Research shouldn't happen in silos. Our platform connects teams, labs, and researchers globally in real-time.",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      icon: BookOpen,
      title: "Open Knowledge",
      description: "We are committed to helping users discover, access, and utilize the 200M+ open-access academic papers spanning all domains.",
      color: "text-fuchsia-600",
      bg: "bg-fuchsia-100",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg text-slate-900 selection:bg-violet-200 selection:text-violet-900">
      {/* Ambient Background Blur */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-violet-300/30 blur-3xl" />
        <div className="absolute right-0 top-40 h-[22rem] w-[22rem] rounded-full bg-fuchsia-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-200/25 blur-3xl" />
      </div>

      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        
        {/* HERO SECTION */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-1.5 text-xs font-bold text-violet-700 shadow-xs backdrop-blur-md">
              <Sparkles size={14} className="text-violet-600" />
              <span>About ResearchNest</span>
            </div>

            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.12]">
              Democratizing{" "}
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                Scientific Discovery
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
              ResearchNest is a unified AI Research Operating System designed to accelerate academic workflows. We bring together paper discovery, intelligent reading, automated citations, and collaborative workspaces into a single powerful platform.
            </p>
          </motion.div>
        </div>

        {/* STATS SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: "Indexed Papers", value: "200M+", hint: "Across all sciences" },
            { label: "AI Copilots", value: "4+", hint: "Read, Write, Search, Gap" },
            { label: "Citation Formats", value: "IEEE & APA", hint: "Publication-ready" },
            { label: "Collaboration", value: "Real-time", hint: "WebSockets Enabled" },
          ].map((stat, idx) => (
            <div key={idx} className="rounded-3xl border border-white/80 bg-white/60 p-6 text-center shadow-lg shadow-violet-900/5 backdrop-blur-md">
              <p className="text-3xl font-black text-violet-700">{stat.value}</p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">{stat.label}</p>
              <p className="mt-1 text-[11px] text-slate-400">{stat.hint}</p>
            </div>
          ))}
        </motion.div>

        {/* MISSION & VISION */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-24 grid md:grid-cols-2 gap-12 items-center"
        >
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-violet-200 to-fuchsia-100 rounded-[3rem] blur-xl opacity-50"></div>
            <div className="relative rounded-[2rem] border border-violet-100 bg-white/80 p-8 shadow-xl backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 mb-6">
                <Target size={24} />
              </div>
              <h2 className="text-2xl font-black text-slate-900">Our Mission</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                To eliminate the friction in academic research. By combining state-of-the-art Generative AI with massive scholarly graphs like OpenAlex and arXiv, we help researchers find the right papers instantly, read them deeply, and formulate robust hypotheses without spending weeks on manual literature reviews.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-3xl font-black text-slate-900">Built for the modern researcher.</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We realized that existing research tools were fragmented. You find papers on one platform, read them in another, highlight in a third, and write in a fourth.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              ResearchNest unifies this process. Whether you're a PhD student doing a systematic review or a Principal Investigator hunting for grant opportunities and research gaps, our AI acts as an always-on, intelligent research assistant.
            </p>
            <div className="pt-4">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:bg-violet-700"
              >
                {user ? "Back to Dashboard" : "Join the Platform"}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* CORE VALUES */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-32 text-center"
        >
          <h2 className="text-3xl font-black text-slate-900">Our Core Principles</h2>
          <p className="mt-3 text-sm text-slate-500 max-w-xl mx-auto">
            The foundation of everything we build at ResearchNest.
          </p>
          
          <div className="mt-12 grid sm:grid-cols-3 gap-8">
            {coreValues.map((val, i) => (
              <div key={i} className="text-left rounded-3xl border border-white/80 bg-white/60 p-8 shadow-sm backdrop-blur-md transition hover:shadow-xl hover:-translate-y-1">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${val.bg} ${val.color} mb-6`}>
                  <val.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">{val.title}</h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
