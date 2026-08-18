import { useState } from "react";
import { Learning } from "../api/client.js";

export default function LearningTab({ project }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleAsk(e) {
    e.preventDefault();
    if (!project) return;
    setLoading(true);
    try {
      const res = await Learning.ask(project._id, question);
      setAnswer(res.answer);
    } finally {
      setLoading(false);
    }
  }

  if (!project) return <p>Create a project in Project Planner first.</p>;

  return (
    <div>
      <h2>📚 Learning Mode</h2>
      <p style={{ color: "var(--muted)" }}>
        Ask about any concept you're stuck on — explanations, not full solutions.
      </p>
      <form onSubmit={handleAsk}>
        <textarea
          rows={3}
          placeholder="e.g. What's the difference between useEffect and useLayoutEffect?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="primary" disabled={loading}>
          {loading ? "Thinking..." : "Ask the mentor"}
        </button>
      </form>
      {answer && <div className="card">{answer}</div>}
    </div>
  );
}
