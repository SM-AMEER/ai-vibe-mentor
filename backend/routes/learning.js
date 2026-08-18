import { Router } from "express";
import ProjectState from "../models/ProjectState.js";
import { askAI } from "../services/ollama.js";

const router = Router();

// Ask the mentor to explain a concept in the context of the student's project/step.
router.post("/:projectId/ask", async (req, res) => {
  try {
    const { question, stepId } = req.body;
    const project = await ProjectState.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const step = stepId ? project.steps.id(stepId) : null;

    const systemPrompt =
      "You are a patient coding mentor teaching a beginner-to-intermediate student. " +
      "Explain concepts clearly with a short example. Avoid just handing over a " +
      "finished solution unless explicitly asked to.";
    const userPrompt = [
      `Project: ${project.projectTitle} (${(project.techStack || []).join(", ")})`,
      step ? `Current step: ${step.title}` : null,
      `Student question: ${question}`,
    ]
      .filter(Boolean)
      .join("\n");

    const answer = await askAI({ systemPrompt, userPrompt });

    project.history.push({ mode: "learning", role: "user", content: question, stepId });
    project.history.push({ mode: "learning", role: "assistant", content: answer, stepId });
    await project.save();

    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
