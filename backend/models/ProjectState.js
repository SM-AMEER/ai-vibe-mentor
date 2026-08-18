import mongoose from "mongoose";
import { dbMode } from "../config/db.js";
import { mockProjectState } from "../config/mockStore.js";

const { Schema } = mongoose;

// A single step inside the project plan (created by Project Planner mode,
// consumed/updated by Learning, Build, Debug, and Quiz modes).
const StepSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
    order: { type: Number, required: true },
    completedAt: { type: Date },
  },
  { _id: true, timestamps: true }
);

// A logged quiz attempt tied to a specific step.
const QuizAttemptSchema = new Schema(
  {
    stepId: { type: Schema.Types.ObjectId },
    score: { type: Number, required: true }, // 0-100
    total: { type: Number, required: true },
    correct: { type: Number, required: true },
    takenAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// A single chat-style turn, tagged by which mode produced it.
const HistoryEntrySchema = new Schema(
  {
    mode: {
      type: String,
      enum: ["planner", "learning", "build", "debug", "quiz"],
      required: true,
    },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    stepId: { type: Schema.Types.ObjectId },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// ProjectState is the single document per project. Progress is NOT a
// separate AI mode — it's a read-only view computed from this document
// (steps[].status, quizAttempts, history), matching the proposal's six
// numbered modes: Planner, Learning, Build, Debug, Quiz, and the
// non-AI Progress view over this state.
const ProjectStateSchema = new Schema(
  {
    studentName: { type: String, default: "" },
    projectTitle: { type: String, required: true },
    projectGoal: { type: String, default: "" },
    techStack: [{ type: String }],
    steps: [StepSchema],
    quizAttempts: [QuizAttemptSchema],
    history: [HistoryEntrySchema],
    currentStepId: { type: Schema.Types.ObjectId, default: null },
  },
  { timestamps: true }
);

// Convenience virtual used by the Progress endpoint.
ProjectStateSchema.methods.computeProgress = function () {
  const total = this.steps.length;
  const completed = this.steps.filter((s) => s.status === "completed").length;
  const avgQuizScore =
    this.quizAttempts.length > 0
      ? Math.round(
          this.quizAttempts.reduce((sum, a) => sum + a.score, 0) /
            this.quizAttempts.length
        )
      : null;

  return {
    totalSteps: total,
    completedSteps: completed,
    percentComplete: total > 0 ? Math.round((completed / total) * 100) : 0,
    quizAttemptsCount: this.quizAttempts.length,
    avgQuizScore,
    lastActivityAt:
      this.history.length > 0
        ? this.history[this.history.length - 1].createdAt
        : this.updatedAt,
  };
};

// Export the real Mongoose model or mock based on db connectivity
const RealModel = mongoose.model("ProjectState", ProjectStateSchema);

// Create a wrapper that uses real MongoDB or mock based on dbMode
class ProjectStateModel {
  static async create(data) {
    if (dbMode === "mock") return mockProjectState.create(data);
    return RealModel.create(data);
  }
  static async findById(id) {
    if (dbMode === "mock") return mockProjectState.findById(id);
    return RealModel.findById(id);
  }
  static async findByIdAndUpdate(id, update, options) {
    if (dbMode === "mock") return mockProjectState.findByIdAndUpdate(id, update, options);
    return RealModel.findByIdAndUpdate(id, update, options);
  }
  static async find(query) {
    if (dbMode === "mock") return mockProjectState.find(query);
    return RealModel.find(query);
  }
}

export default ProjectStateModel;
