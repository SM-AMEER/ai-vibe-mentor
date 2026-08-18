import { Router } from "express";
import ProjectState from "../models/ProjectState.js";
import { askAI } from "../services/ollama.js";

const router = Router();

// Paste an error / broken code snippet and get debugging guidance.
router.post("/:projectId/diagnose", async (req, res) => {
  try {
    const { errorText, codeSnippet, stepId } = req.body;
    const project = await ProjectState.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const step = stepId ? project.steps.id(stepId) : null;

    const systemPrompt =
      "You are a calm, methodical debugging mentor. Given an error message and " +
      "optional code, identify the likely root cause first, then give a minimal " +
      "fix, then one sentence on how to avoid it next time. Do not rewrite the " +
      "whole file unless necessary.";
    const userPrompt = [
      `Project: ${project.projectTitle} (${(project.techStack || []).join(", ")})`,
      step ? `Step: ${step.title}` : null,
      `Error:\n${errorText || "(none provided)"}`,
      codeSnippet ? `Relevant code:\n${codeSnippet}` : null,
    ]
      .filter(Boolean)
      .join("\n\n");

    const answer = await askAI({ systemPrompt, userPrompt, temperature: 0.2 });

    project.history.push({
      mode: "debug",
      role: "user",
      content: errorText || codeSnippet || "",
      stepId,
    });
    project.history.push({ mode: "debug", role: "assistant", content: answer, stepId });
    await project.save();

    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
