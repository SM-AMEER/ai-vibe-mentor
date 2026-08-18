import { useState } from "react";
import { Debug } from "../api/client.js";

export default function DebugTab({ project }) {
  const [errorText, setErrorText] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleDiagnose(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await Debug.diagnose(project._id, errorText, codeSnippet);
      setAnswer(res.answer);
    } finally {
      setLoading(false);
    }
  }

  if (!project) return <p>Create a project in Project Planner first.</p>;

  return (
    <div>
      <h2>🐛 Debug Mode</h2>
      <p style={{ color: "var(--muted)" }}>
        Paste the error and the relevant code — get root cause first, then a fix.
      </p>
      <form onSubmit={handleDiagnose}>
        <label>Error message</label>
        <textarea rows={3} value={errorText} onChange={(e) => setErrorText(e.target.value)} />
        <br /><br />
        <label>Relevant code (optional)</label>
        <textarea rows={5} value={codeSnippet} onChange={(e) => setCodeSnippet(e.target.value)} />
        <br />
        <button className="primary" disabled={loading}>
          {loading ? "Diagnosing..." : "Diagnose"}
        </button>
      </form>
      {answer && <div className="card">{answer}</div>}
    </div>
  );
}
