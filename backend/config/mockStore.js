// In-memory mock store for testing without MongoDB

const store = {
  projects: {}, // projectId -> { title, goal, steps, quizAttempts, chat }
};

let projectIdCounter = 0;

export const mockProjectState = {
  async create(data) {
    const id = String(++projectIdCounter);
    store.projects[id] = {
      _id: id,
      studentName: data.studentName || "Anonymous",
      projectTitle: data.projectTitle,
      projectGoal: data.projectGoal || "",
      techStack: data.techStack || [],
      steps: data.steps || [],
      quizAttempts: [],
      chatHistory: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return store.projects[id];
  },

  async findById(projectId) {
    const p = store.projects[projectId];
    if (!p) throw new Error("Project not found");
    return p;
  },

  async findByIdAndUpdate(projectId, update, options = {}) {
    const p = store.projects[projectId];
    if (!p) throw new Error("Project not found");
    Object.assign(p, update, { updatedAt: new Date() });
    return p;
  },

  async find(query = {}) {
    return Object.values(store.projects);
  },
};

export default store;
