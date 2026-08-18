import { Router } from "express";
import ProjectState from "../models/ProjectState.js";
import { askAI } from "../services/ollama.js";

const router = Router();

// Generate a short multiple-choice quiz for a step. Returns raw AI text;
// the frontend/skill layer is expected to render it (kept simple for v1 —
// see README for the structured-JSON upgrade path).
router.post("/:projectId/generate", async (req, res) => {
  try {
    const { stepId, numQuestions = 5 } = req.body;
    const project = await ProjectState.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const step = stepId ? project.steps.id(stepId) : null;

    const systemPrompt =
      `You are a quiz generator. Output ONLY valid JSON, no markdown fences, ` +
      `no commentary. Shape: {"questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0}]}. ` +
      `Generate exactly ${numQuestions} questions.`;
    const userPrompt = `Topic: ${step ? step.title : project.projectTitle} for a project using ${(project.techStack || []).join(", ")}.`;

    const raw = await askAI({ systemPrompt, userPrompt, temperature: 0.5 });

    let quiz;
    try {
      quiz = JSON.parse(raw.replace(/```json|```/g, "").trim());
    } catch {
      return res.status(502).json({ error: "AI did not return valid quiz JSON", raw });
    }

    res.json(quiz);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit answers, score them, and log the attempt (feeds the Progress view).
router.post("/:projectId/submit", async (req, res) => {
  try {
    const { stepId, answers, correctAnswers } = req.body;
    // answers / correctAnswers: arrays of option indices, same length.
    const project = await ProjectState.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const total = correctAnswers.length;
    const correct = answers.filter((a, i) => a === correctAnswers[i]).length;
    const score = Math.round((correct / total) * 100);

    project.quizAttempts.push({ stepId, score, total, correct });
    await project.save();

    res.json({ score, correct, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
