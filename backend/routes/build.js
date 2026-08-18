import { Router } from "express";
import ProjectState from "../models/ProjectState.js";
import { askAI } from "../services/ollama.js";

const router = Router();

function findStep(project, stepId) {
  if (!stepId || !Array.isArray(project.steps)) {
    return null;
  }

  // Mongoose subdocument array
  if (typeof project.steps.id === "function") {
    return project.steps.id(stepId) || null;
  }

  // In-memory/mock array
  return (
    project.steps.find(
      (step) =>
        String(step._id ?? step.id ?? "") === String(stepId)
    ) || null
  );
}

// Ask for code / implementation help on a specific step.
router.post("/:projectId/generate", async (req, res) => {
  try {
    const { prompt, stepId } = req.body;

    const project = await ProjectState.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    const step = findStep(project, stepId);

    const systemPrompt =
      "You are a hands-on coding partner (vibe-coding style). " +
      "Write working, well-commented code for the requested step, " +
      "in the student's declared tech stack. " +
      "Do not introduce technologies outside the declared stack " +
      "unless absolutely necessary. " +
      "Keep explanations brief and focused on the why.";

    const userPrompt = [
      `Project: ${project.projectTitle || "Untitled Project"}`,
      `Tech stack: ${(project.techStack || []).join(", ")}`,
      step
        ? `Step: ${step.title || "Untitled step"} — ${
            step.description || ""
          }`
        : null,
      `Request: ${prompt || "Provide implementation guidance for this step."}`,
    ]
      .filter(Boolean)
      .join("\n");

    console.log(
      `[build] generating for project=${req.params.projectId}, step=${stepId || "none"}`
    );

    const answer = await askAI({
      systemPrompt,
      userPrompt,
      temperature: 0.3,
    });

    // Make sure history exists in mock mode too.
    if (!Array.isArray(project.history)) {
      project.history = [];
    }

    project.history.push({
      mode: "build",
      role: "user",
      content: prompt || "",
      stepId: stepId || null,
    });

    project.history.push({
      mode: "build",
      role: "assistant",
      content: answer,
      stepId: stepId || null,
    });

    if (step && (!step.status || step.status === "not_started")) {
      step.status = "in_progress";
    }

    await project.save();

    console.log("[build] generation successful");

    return res.json({
      answer,
    });
  } catch (err) {
    console.error("[build] generation failed:", err);

    return res.status(500).json({
      error: err.message || "Build generation failed",
    });
  }
});

// Mark a step as completed.
router.post("/:projectId/steps/:stepId/complete", async (req, res) => {
  try {
    const project = await ProjectState.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    const step = findStep(project, req.params.stepId);

    if (!step) {
      return res.status(404).json({
        error: "Step not found",
      });
    }

    step.status = "completed";
    step.completedAt = new Date();

    await project.save();

    return res.json(project);
  } catch (err) {
    console.error("[build] complete step failed:", err);

    return res.status(500).json({
      error: err.message || "Failed to complete step",
    });
  }
});

export default router;