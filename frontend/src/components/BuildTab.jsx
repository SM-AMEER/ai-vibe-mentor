import { useEffect, useState } from "react";
import { Build } from "../api/client.js";

function getErrorMessage(err, fallback) {
  const data = err?.response?.data;

  // Backend returned an object like:
  // { error: { code: "...", message: "..." } }
  if (data?.error) {
    if (typeof data.error === "string") {
      return data.error;
    }

    if (typeof data.error === "object") {
      return (
        data.error.message ||
        data.error.code ||
        JSON.stringify(data.error)
      );
    }
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof err?.message === "string") {
    return err.message;
  }

  return fallback;
}

export default function BuildTab({ project }) {
  const [stepId, setStepId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);

  const steps = Array.isArray(project?.steps) ? project.steps : [];

  useEffect(() => {
    const firstStep = project?.steps?.[0];

    if (firstStep) {
      setStepId(firstStep._id || firstStep.id || "0");
    } else {
      setStepId("");
    }

    setAnswer(null);
    setError(null);
  }, [project]);

  async function handleGenerate(e) {
    e.preventDefault();

    if (!project?._id) {
      setError("Create a project in Project Planner first.");
      return;
    }

    const selectedStep = steps.find(
      (step) => (step._id || step.id) === stepId
    );

    const cleanPrompt =
      prompt.trim() ||
      selectedStep?.title ||
      "";

    if (!cleanPrompt) {
      setError("Please enter what you want the AI to build.");
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const res = await Build.generate(
        project._id,
        cleanPrompt,
        stepId || undefined
      );

      setAnswer(
        typeof res.answer === "string"
          ? res.answer
          : JSON.stringify(res.answer, null, 2)
      );

      setPrompt("");
    } catch (err) {
      console.error("Build generation failed:", err);

      setError(
        getErrorMessage(
          err,
          "Failed to generate implementation help."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleComplete() {
    if (!project?._id || !stepId) return;

    setCompleting(true);
    setError(null);

    try {
      await Build.completeStep(project._id, stepId);
    } catch (err) {
      console.error("Complete step failed:", err);

      setError(
        getErrorMessage(
          err,
          "Failed to complete the step."
        )
      );
    } finally {
      setCompleting(false);
    }
  }

  if (!project) {
    return <p>Create a project in Project Planner first.</p>;
  }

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
          padding: 8,
        }}
      >
        <option value="">
          (general / no step)
        </option>

        {steps.map((s, index) => {
          const id = s._id || s.id || String(index);
          const title = s.title || `Step ${index + 1}`;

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
          rows={4}
          placeholder="e.g. Create the HTML structure for the attendance checker"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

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
            color: "#e6685a",
            marginTop: 12,
            whiteSpace: "pre-wrap",
          }}
        >
          {error}
        </div>
      )}

      {answer && (
        <div
          className="card"
          style={{ marginTop: 12 }}
        >
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "inherit",
              margin: 0,
            }}
          >
            {answer}
          </pre>
        </div>
      )}

      {stepId && (
        <button
          className="primary"
          style={{
            background: "#2c7a4b",
            marginTop: 12,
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