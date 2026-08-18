import { useState } from "react";
import { Planner } from "../api/client.js";

export default function PlannerTab({ project, setProject }) {
  const [studentName, setStudentName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectGoal, setProjectGoal] = useState("");
  const [techStack, setTechStack] = useState("React, Node.js, MongoDB");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const created = await Planner.create({
        studentName,
        projectTitle,
        projectGoal,
        techStack: techStack.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setProject(created);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  if (project) {
    return (
      <div>
        <h2>{project.projectTitle}</h2>
        <p style={{ color: "var(--muted)" }}>{project.projectGoal}</p>
        <div className="card">
          <strong>Plan ({project.steps?.length || 0} steps)</strong>

          {(project.steps || []).map((s, index) => {
            const title = s.title || `Step ${index + 1}`;
            const status = s.status || "pending";
            const stepId = s._id || s.id || `step-${index}`;

            return (
              <div className="step-item" key={stepId}>
                <span>{title}</span>

                <span
                  className={`status-badge ${
                    status === "completed" ? "completed" : ""
                  }`}
                >
                  {String(status).replace("_", " ")}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>Project Planner</h2>
      <p style={{ color: "var(--muted)" }}>
        Describe your project once — the mentor drafts a step-by-step plan
        that the other modes work off of.
      </p>
      <form onSubmit={handleCreate}>
        <label>Your name</label>
        <input value={studentName} onChange={(e) => setStudentName(e.target.value)} />
        <br /><br />
        <label>Project title</label>
        <input
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          required
        />
        <br /><br />
        <label>Project goal</label>
        <textarea
          rows={3}
          value={projectGoal}
          onChange={(e) => setProjectGoal(e.target.value)}
        />
        <br /><br />
        <label>Tech stack (comma-separated)</label>
        <input value={techStack} onChange={(e) => setTechStack(e.target.value)} />
        <br />
        <button className="primary" type="submit" disabled={loading}>
          {loading ? "Generating plan..." : "Create Project & Generate Plan"}
        </button>
        {error && <p style={{ color: "#e6685a" }}>{error}</p>}
      </form>
    </div>
  );
}