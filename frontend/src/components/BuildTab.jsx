import { useEffect, useState } from "react";
import { Build } from "../api/client.js";

function toDisplayText(value, fallback = "") {
  if (value === null || value === undefined) {
    return fallback;
  }

  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function getErrorMessage(err, fallback) {
  const data = err?.response?.data;

  if (data?.error !== undefined) {
    return toDisplayText(data.error, fallback);
  }

  if (data?.message !== undefined) {
    return toDisplayText(data.message, fallback);
  }

  if (err?.message !== undefined) {
    return toDisplayText(err.message, fallback);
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

  const steps = Array.isArray(project?.steps)
    ? project.steps
    : [];

  useEffect(() => {
    const firstStep = project?.steps?.[0];

    if (firstStep) {
      setStepId(
        firstStep._id ||
        firstStep.id ||
        "0"
      );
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
      (step) =>
        String(step._id || step.id) ===
        String(stepId)
    );

    const cleanPrompt =
      prompt.trim() ||
      selectedStep?.title ||
      "";

    if (!cleanPrompt) {
      setError(
        "Please enter what you want the AI to build."
      );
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
        toDisplayText(
          res?.answer,
          "No response was returned by the AI."
        )
      );

      setPrompt("");
    } catch (err) {
      console.error(
        "Build generation failed:",
        err
      );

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
    if (!project?._id || !stepId) {
      return;
    }

    setCompleting(true);
    setError(null);

    try {
      await Build.completeStep(
        project._id,
        stepId
      );
    } catch (err) {
      console.error(
        "Complete step failed:",
        err
      );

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
    return (
      <p>
        Create a project in Project Planner first.
      </p>
    );
  }

  return (
    <div>
      <h2>💻 Build Mode</h2>

      <p style={{ color: "var(--muted)" }}>
        Get implementation help for the step you're
        currently working on.
      </p>

      <label>Step</label>

      <select
        value={stepId}
        onChange={(e) =>
          setStepId(e.target.value)
        }
        style={{
          width: "100%",
          padding: 8,
        }}
      >
        <option value="">
          (general / no step)
        </option>

        {steps.map((step, index) => {
          const id =
            step._id ||
            step.id ||
            String(index);

          const title =
            typeof step.title === "string"
              ? step.title
              : `Step ${index + 1}`;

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
          onChange={(e) =>
            setPrompt(e.target.value)
          }
        />

        <button
          className="primary"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Generating..."
            : "Generate"}
        </button>
      </form>

      {error !== null && (
        <div
          className="card"
          style={{
            color: "#e6685a",
            marginTop: 12,
            whiteSpace: "pre-wrap",
          }}
        >
          {toDisplayText(
            error,
            "An unknown error occurred."
          )}
        </div>
      )}

      {answer !== null && (
        <div
          className="card"
          style={{
            marginTop: 12,
          }}
        >
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "inherit",
              margin: 0,
            }}
          >
            {toDisplayText(answer)}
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