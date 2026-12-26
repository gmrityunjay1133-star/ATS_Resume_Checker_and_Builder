import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Wand2,
  Copy,
  Check,
  Loader2,
  Sparkles,
  CheckCircle2,
  RotateCcw
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";

function AIRewriter() {
  const location = useLocation();
  const [text, setText] = useState(location.state?.text || "");
  const [jobDescription, setJobDescription] = useState(
    location.state?.jobDescription || ""
  );
  const [mode, setMode] = useState("bullet");
  const [tone, setTone] = useState("impact");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRewrite = async () => {
    if (!text.trim()) {
      toast.error("Please paste some resume text to rewrite.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await api.post("/ats/rewrite", {
        text,
        jobDescription,
        mode,
        tone
      });
      setResult(response.data?.data || null);
      toast.success("Text rewritten successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to rewrite text right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy automatically.");
    }
  };

  return (
    <main className="main-container">
      <section className="hero hero-compact">
        <div className="hero-badge">
          <Wand2 size={15} />
          AI RESUME REWRITER
        </div>
        <h1>
          Rewrite Weak Bullets Into
          <span> Impact Statements.</span>
        </h1>
        <p>
          Strengthen passive wording, align with job-specific keywords, and
          generate ATS-ready alternatives in seconds.
        </p>
      </section>

      <section className="analyzer-grid">
        <div className="input-card">
          <div className="card-heading">
            <div className="heading-icon">
              <Wand2 size={20} />
            </div>
            <div>
              <h2>Original Resume Text</h2>
              <p>Paste bullet points, experience, or your summary</p>
            </div>
          </div>

          <div className="rewriter-controls">
            <label>
              Section Mode
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="bullet">Bullet Points</option>
                <option value="summary">Professional Summary</option>
                <option value="experience">Experience Description</option>
                <option value="project">Project Description</option>
              </select>
            </label>

            <label>
              Writing Tone
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="impact">High Impact</option>
                <option value="concise">Concise</option>
                <option value="technical">Technical</option>
                <option value="executive">Executive</option>
              </select>
            </label>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Example:\nworked on building a web app using React and Node\nresponsible for backend APIs and MongoDB database\nhelped with improving loading speed`}
            rows={10}
          />
        </div>

        <div className="input-card">
          <div className="card-heading">
            <div className="heading-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <h2>Target Job Description (Optional)</h2>
              <p>Helps weave role-relevant keywords into your rewrite</p>
            </div>
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste a target job description to tailor the rewrite..."
            rows={12}
          />
        </div>
      </section>

      <div className="action-area">
        <button
          type="button"
          className="analyze-button"
          onClick={handleRewrite}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="spin" size={19} />
              Rewriting...
            </>
          ) : (
            <>
              <Wand2 size={18} />
              Rewrite with AI
            </>
          )}
        </button>

        <button
          type="button"
          className="reset-button"
          onClick={() => {
            setText("");
            setJobDescription("");
            setResult(null);
          }}
          disabled={loading}
        >
          <RotateCcw size={16} />
          Clear
        </button>
      </div>

      {result && (
        <section className="results-section">
          <div className="result-card rewrite-output-card">
            <div className="section-title-row">
              <h3>
                <Sparkles size={19} />
                Rewritten Output
                <span className="engine-badge">
                  {result.engine === "built-in-nlp"
                    ? "Smart NLP Engine"
                    : result.engine?.startsWith("openai")
                      ? `OpenAI (${result.engine.replace(/^openai\s*\(?|\)$/g, "") || "gpt-4o-mini"})`
                      : `AI (${result.engine})`}
                </span>
              </h3>

              <button
                type="button"
                className="builder-btn secondary small-btn"
                onClick={() => handleCopy(result.rewrittenText)}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="rewritten-box">{result.rewrittenText}</pre>

            {result.keywordsAdded?.length > 0 && (
              <div className="rewrite-meta-block">
                <h4>Keywords Integrated</h4>
                <div className="tags-container">
                  {result.keywordsAdded.map((kw) => (
                    <span className="keyword-tag" key={kw}>
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.improvements?.length > 0 && (
              <div className="rewrite-meta-block">
                <h4>What Improved</h4>
                <ul className="compact-check-list">
                  {result.improvements.map((note, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {result.alternatives?.length > 0 && (
            <div className="result-card">
              <h3>Alternative Versions</h3>
              <div className="alternatives-grid">
                {result.alternatives.map((alt, idx) => (
                  <div key={idx} className="alternative-card">
                    <p>{alt}</p>
                    <button
                      type="button"
                      className="builder-btn secondary small-btn"
                      onClick={() => handleCopy(alt)}
                    >
                      <Copy size={13} />
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default AIRewriter;
