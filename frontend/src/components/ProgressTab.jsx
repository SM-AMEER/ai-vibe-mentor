import { useEffect, useState } from "react";
import { Progress } from "../api/client.js";

// Progress is a read-only view into Project State (step history + quiz
// scores) — it is not a seventh AI-driven mode, it just visualizes what
// the other five modes have already written to the project document.
export default function ProgressTab({ project }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (project) Progress.get(project._id).then(setData);
  }, [project]);

  if (!project) return <p>Create a project in Project Planner first.</p>;
  if (!data) return <p>Loading progress...</p>;

  const { summary, steps, quizAttempts } = data;

  return (
    <div>
      <h2>📊 Progress</h2>
      <div className="card">
        <div>Steps completed: {summary.completedSteps} / {summary.totalSteps} ({summary.percentComplete}%)</div>
        <div>Quiz attempts: {summary.quizAttemptsCount}</div>
        <div>Average quiz score: {summary.avgQuizScore ?? "—"}%</div>
      </div>

      <div className="card">
        <strong>Step history</strong>
        {steps.map((s) => (
          <div className="step-item" key={s._id}>
            <span>{s.title}</span>
            <span className={`status-badge ${s.status === "completed" ? "completed" : ""}`}>
              {s.status.replace("_", " ")}
            </span>
          </div>
        ))}
      </div>

      <div className="card">
        <strong>Quiz scores</strong>
        {quizAttempts.length === 0 && <div style={{ color: "var(--muted)" }}>No quizzes taken yet.</div>}
        {quizAttempts.map((a, i) => (
          <div className="step-item" key={i}>
            <span>{new Date(a.takenAt).toLocaleString()}</span>
            <span>{a.score}% ({a.correct}/{a.total})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
