import { useState } from "react";
import { Quiz } from "../api/client.js";

export default function QuizTab({ project }) {
  const [stepId, setStepId] = useState(project?.steps?.[0]?._id || "");
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    setResult(null);
    try {
      const q = await Quiz.generate(project._id, stepId || undefined, 5);
      setQuiz(q);
      setAnswers(new Array(q.questions.length).fill(null));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    const correctAnswers = quiz.questions.map((q) => q.correctIndex);
    const res = await Quiz.submit(project._id, stepId || undefined, answers, correctAnswers);
    setResult(res);
  }

  if (!project) return <p>Create a project in Project Planner first.</p>;

  return (
    <div>
      <h2>📝 Quiz Mode</h2>
      <p style={{ color: "var(--muted)" }}>
        Quick check on the concepts behind the current step.
      </p>
      <select value={stepId} onChange={(e) => setStepId(e.target.value)} style={{ width: "100%", padding: 8 }}>
        {project.steps.map((s) => (
          <option key={s._id} value={s._id}>{s.title}</option>
        ))}
      </select>
      <br /><br />
      <button className="primary" onClick={handleGenerate} disabled={loading}>
        {loading ? "Generating quiz..." : "Generate quiz"}
      </button>

      {quiz && (
        <div className="card">
          {quiz.questions.map((q, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <strong>{i + 1}. {q.question}</strong>
              {q.options.map((opt, oi) => (
                <div key={oi}>
                  <label>
                    <input
                      type="radio"
                      name={`q${i}`}
                      checked={answers[i] === oi}
                      onChange={() => {
                        const next = [...answers];
                        next[i] = oi;
                        setAnswers(next);
                      }}
                    />{" "}
                    {opt}
                  </label>
                </div>
              ))}
            </div>
          ))}
          <button className="primary" onClick={handleSubmit}>Submit answers</button>
        </div>
      )}

      {result && (
        <div className="card">
          Score: {result.score}% ({result.correct}/{result.total} correct)
        </div>
      )}
    </div>
  );
}
