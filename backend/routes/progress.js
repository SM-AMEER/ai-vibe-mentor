import { Router } from "express";
import ProjectState from "../models/ProjectState.js";

const router = Router();

// Progress is a computed view over ProjectState (step history + quiz
// scores) — it is intentionally NOT an AI-driven mode, matching the
// proposal's six numbered features.
router.get("/:projectId", async (req, res) => {
  try {
    const project = await ProjectState.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    res.json({
      projectTitle: project.projectTitle,
      steps: project.steps,
      quizAttempts: project.quizAttempts,
      summary: project.computeProgress(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
