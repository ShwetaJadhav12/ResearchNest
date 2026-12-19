import { Link } from "react-router-dom";
import { ArrowRight, Compass, BookOpen, Quote, Target } from "lucide-react";
import HeroPreview from "./Heropreview";

export default function Hero() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <section className="rn-hero">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <div className="rn-eyebrow"><span /> A little clarity. A lot of discovery.</div>
            <h1 className="rn-hero-title">Big ideas need<br />a place to <em>grow.</em></h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
              Bring your papers, questions, and next breakthrough together. Discover research, connect the dots, and write with confidence in one thoughtful workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={user ? "/dashboard" : "/register"} className="rn-primary-link">
                {user ? "Open your workspace" : "Start researching free"}<ArrowRight size={17} />
              </Link>
              <Link to="/discovery" className="rn-secondary-link"><Compass size={17} />Explore papers</Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-2"><BookOpen size={15} />200M+ papers</span>
              <span className="flex items-center gap-2"><Target size={15} />Research gap finder</span>
              <span className="flex items-center gap-2"><Quote size={15} />Citations included</span>
            </div>
          </div>
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}
