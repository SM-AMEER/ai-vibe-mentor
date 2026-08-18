import { Router } from "express";
import ProjectState from "../models/ProjectState.js";
import { askAI } from "../services/ollama.js";

const router = Router();

// Create a new project and ask the AI to draft an initial step plan.
router.post("/", async (req, res) => {
  try {
    const { studentName, projectTitle, projectGoal, techStack } = req.body;
    if (!projectTitle) {
      return res.status(400).json({ error: "projectTitle is required" });
    }

    const systemPrompt =
      "You are a project planning mentor for a solo student software project. " +
      "Given a project title, goal, and tech stack, output a numbered list of 5-8 " +
      "concrete build steps, one per line, no extra commentary.";
    const userPrompt = `Title: ${projectTitle}\nGoal: ${projectGoal || "N/A"}\nTech stack: ${(techStack || []).join(", ") || "N/A"}`;

    let planText = "";
    try {
      planText = await askAI({ systemPrompt, userPrompt });
    } catch (aiErr) {
      // AI offline (e.g. Ollama not running) shouldn't block project creation.
      console.warn("[planner] AI plan generation skipped:", aiErr.message);
    }

    const steps = planText
      .split("\n")
      .map((line) => line.replace(/^\s*\d+[.)]\s*/, "").trim())
      .filter(Boolean)
      .map((title, i) => ({ title, order: i }));

    const project = await ProjectState.create({
      studentName,
      projectTitle,
      projectGoal,
      techStack,
      steps,
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch a project by id.
router.get("/:id", async (req, res) => {
  try {
    const project = await ProjectState.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Regenerate / edit the step plan.
router.put("/:id/steps", async (req, res) => {
  try {
    const { steps } = req.body; // [{ title, description, order }]
    const project = await ProjectState.findByIdAndUpdate(
      req.params.id,
      { steps },
      { new: true }
    );
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
