import { useEffect, useState } from "react";
import { Build } from "../api/client.js";

export default function BuildTab({ project }) {
  const [stepId, setStepId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (project?.steps?.length > 0) {
      const firstStep = project.steps[0];
      setStepId(firstStep._id || firstStep.id || "");
    } else {
      setStepId("");
    }

    setAnswer("");
    setError("");
  }, [project]);

  async function handleGenerate(e) {
    e.preventDefault();

    console.log("[BuildTab] Generate clicked");

    if (!project?._id) {
      setError("Create a project first.");
      return;
    }

    const cleanPrompt = prompt.trim();

    if (!cleanPrompt) {
      setError("Please enter what you want the AI to build.");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");

    console.log("[BuildTab] Sending request:", {
      projectId: project._id,
      prompt: cleanPrompt,
      stepId,
    });

    try {
      const result = await Build.generate(
        project._id,
        cleanPrompt,
        stepId || undefined
      );

      console.log("[BuildTab] Response:", result);

      setAnswer(result?.answer || "AI returned no answer.");
      setPrompt("");
    } catch (err) {
      console.error("[BuildTab] Generate failed:", err);

      setError(
        err.response?.data?.error ||
        err.message ||
        "Failed to generate."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleComplete() {
    if (!project?._id || !stepId) return;

    setCompleting(true);
    setError("");

    try {
      await Build.completeStep(project._id, stepId);
    } catch (err) {
      console.error("[BuildTab] Complete failed:", err);

      setError(
        err.response?.data?.error ||
        err.message ||
        "Failed to complete step."
      );
    } finally {
      setCompleting(false);
    }
  }

  if (!project) {
    return (
      <div>
        <h2>💻 Build Mode</h2>
        <p>Create a project in Project Planner first.</p>
      </div>
    );
  }

  const steps = Array.isArray(project.steps) ? project.steps : [];

  return (
    <div>
      <h2>💻 Build Mode</h2>

      <p style={{ color: "var(--muted)" }}>
        Get implementation help for the step you're currently working on.
      </p>

      <label>Step</label>

      <select
        value={stepId}
        onChange={(e) => setStepId(e.target.value)}
        style={{
          width: "100%",
          padding: "8px",
        }}
      >
        <option value="">General / no step</option>

        {steps.map((step, index) => {
          const id = step._id || step.id || `step-${index}`;
          const title = step.title || `Step ${index + 1}`;

          return (
            <option key={id} value={id}>
              {title}
            </option>
          );
        })}
      </select>

      <br />
      <br />

      <form onSubmit={handleGenerate}>
        <textarea
          rows={5}
          placeholder="Example: Create the HTML structure for the attendance checker."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        <br />
        <br />

        <button
          className="primary"
          type="submit"
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate"}
        </button>
      </form>

      {error && (
        <div
          className="card"
          style={{
            marginTop: "15px",
            color: "#e6685a",
          }}
        >
          {error}
        </div>
      )}

      {answer && (
        <div className="card" style={{ marginTop: "15px" }}>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              margin: 0,
              fontFamily: "inherit",
            }}
          >
            {answer}
          </pre>
        </div>
      )}

      {stepId && (
        <button
          type="button"
          className="primary"
          style={{
            background: "#2c7a4b",
            marginTop: "15px",
          }}
          onClick={handleComplete}
          disabled={completing}
        >
          {completing
            ? "Completing..."
            : "Mark step complete"}
        </button>
      )}
    </div>
  );
}