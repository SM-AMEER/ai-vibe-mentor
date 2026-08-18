import { useState } from "react";
import PlannerTab from "./components/PlannerTab.jsx";
import LearningTab from "./components/LearningTab.jsx";
import BuildTab from "./components/BuildTab.jsx";
import DebugTab from "./components/DebugTab.jsx";
import QuizTab from "./components/QuizTab.jsx";
import ProgressTab from "./components/ProgressTab.jsx";

// Matches the proposal's diagram exactly: five AI-driven modes plus
// Progress, which is a view into Project State rather than a 7th mode.
const TABS = [
  { key: "planner", label: "📋 Project Planner" },
  { key: "learning", label: "📚 Learning Mode" },
  { key: "build", label: "💻 Build Mode" },
  { key: "debug", label: "🐛 Debug Mode" },
  { key: "quiz", label: "📝 Quiz Mode" },
  { key: "progress", label: "📊 Progress" },
];

export default function App() {
  const [active, setActive] = useState("planner");
  const [project, setProject] = useState(null);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>AI Vibe Coding Mentor</h1>
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab-button ${active === t.key ? "active" : ""}`}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </aside>
      <main className="main-content">
        {active === "planner" && <PlannerTab project={project} setProject={setProject} />}
        {active === "learning" && <LearningTab project={project} />}
        {active === "build" && <BuildTab project={project} />}
        {active === "debug" && <DebugTab project={project} />}
        {active === "quiz" && <QuizTab project={project} />}
        {active === "progress" && <ProgressTab project={project} />}
      </main>
    </div>
  );
}
