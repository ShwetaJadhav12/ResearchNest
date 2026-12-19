import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/landing/LandingPage";
import FeatureDetail from "./pages/landing/FeatureDetail";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Projects from "./pages/projects/Projects";
import WorkspaceDetail from "./pages/projects/WorkspaceDetail";
import ResearchAssistant from "./pages/research/ResearchAssistant";
import PaperReader from "./pages/reader/PaperReader";
import ResearchDiscovery from "./pages/discovery/ResearchDiscovery";
import KnowledgeGraph from "./pages/knowledge/KnowledgeGraph";
import Settings from "./pages/settings/Settings";
import About from "./pages/about/About";

import Notifications from "./pages/notifications/Notifications";
import CommandPalette from "./components/common/CommandPalette";

function App() {
  return (
    <BrowserRouter>
      <CommandPalette />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/about" element={<About />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/features/:slug" element={<FeatureDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:workspaceId" element={<WorkspaceDetail />} />
        <Route path="/workspaces/:workspaceId" element={<WorkspaceDetail />} />
        <Route path="/research" element={<ResearchAssistant />} />
        <Route path="/reader" element={<PaperReader />} />
        <Route path="/reader/:paperId" element={<PaperReader />} />
        <Route path="/discovery" element={<ResearchDiscovery />} />
        <Route path="/knowledge-graph" element={<KnowledgeGraph />} />
        <Route path="/research-horizon" element={<KnowledgeGraph />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/notifications" element={<Notifications />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
