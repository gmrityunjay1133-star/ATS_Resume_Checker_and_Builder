import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FileText,
  Target,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Search,
  BriefcaseBusiness,
  TrendingUp,
  Zap,
  Upload,
  Brain,
  Wand2
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import { useAuth } from "../context/authContext";

function getScoreColor(score) {
  if (score >= 75) return "#16a34a";
  if (score >= 50) return "#b45309";
  return "#b91c1c";
}

function ScoreCircle({ score }) {
  const safeScore = Math.min(Math.max(score, 0), 100);
  const color = getScoreColor(score);

  return (
    <div
      className="score-circle"
      style={{
        background: `conic-gradient(${color} ${safeScore * 3.6}deg, #d5d9df 0deg)`
      }}
    >
      <div className="score-inner">
        <h2>{score}%</h2>
        <span>ATS Score</span>
      </div>
    </div>
  );
}

function Analyzer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [resumeText, setResumeText] = useState(
    location.state?.resumeText || ""
  );
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePDFUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("PDF must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);

    try {
      const response = await api.post("/upload/resume", formData);
      const extractedText = response.data?.data?.text;

      if (!response.data?.success || !extractedText) {
        throw new Error("No readable resume text found.");
      }

      setResumeText(extractedText);
      setResult(null);
      toast.success("Resume PDF uploaded successfully!");
    } catch (error) {
      console.error("PDF Upload Error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "PDF upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const analyzeResume = async () => {
    if (!resumeText.trim()) {
      toast.error("Please enter your resume text.");
      return;
    }

    if (!jobDescription.trim()) {
      toast.error("Please enter the job description.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await api.post("/ats/analyze", {
        resumeText,
        jobDescription
      });

      const analysisResult = response.data?.data;

      if (!response.data?.success || !analysisResult) {
        throw new Error(response.data?.message || "Invalid ATS response.");
      }

      setResult(analysisResult);
      toast.success(
        analysisResult.analysisId
          ? "Analysis complete & saved to your dashboard!"
          : "Resume analyzed successfully!"
      );
    } catch (error) {
      console.error("ATS Analysis Error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to analyze resume. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResumeText("");
    setJobDescription("");
    setResult(null);
    toast.success("Form cleared.");
  };

  const score = Number(result?.score ?? 0);
  const breakdown = result?.breakdown || {};

  const breakdownItems = [
    { label: "Keyword Match", value: breakdown.keyword },
    { label: "Semantic Match", value: breakdown.semantic },
    { label: "Skills Match", value: breakdown.skills },
    { label: "Resume Structure", value: breakdown.structure },
    { label: "Resume Length", value: breakdown.length }
  ];

  const matchedSkills = result?.matchedSkills || [];
  const contextualSkills = result?.contextualSkills || [];
  const missingSkills = result?.missingSkills || [];
  const matchedKeywords = result?.matchedKeywords || [];
  const missingKeywords = result?.missingKeywords || [];
  const semanticMatches = result?.semanticMatches || [];
  const jobRecommendations = result?.jobRecommendations || [];

  return (
    <main className="main-container">
      <section className="hero">
        <div className="hero-badge">
          <Sparkles size={15} />
          SEMANTIC ATS &amp; AI RESUME ANALYZER
        </div>

        <h1>
          Make Your Resume
          <span> Stand Out.</span>
        </h1>

        <p>
          Analyze your resume with semantic matching, contextual skill
          recognition, job-specific recommendations, and instant AI rewriting.
        </p>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon charcoal">
            <Brain />
          </div>
          <div>
            <h3>Semantic Matching</h3>
            <p>Concept &amp; stem similarity</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon charcoal">
            <Target />
          </div>
          <div>
            <h3>Contextual Skills</h3>
            <p>Explicit &amp; inferred detection</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon charcoal">
            <TrendingUp />
          </div>
          <div>
            <h3>Role Insights &amp; AI</h3>
            <p>Targeted rewrites &amp; tips</p>
          </div>
        </div>
      </section>

      <section className="analyzer-grid">
        <div className="input-card">
          <div className="card-heading">
            <div className="heading-icon">
              <FileText />
            </div>
            <div>
              <h2>Your Resume</h2>
              <p>Upload a PDF or paste your resume content below</p>
              <label className="upload-button">
                {uploading ? (
                  <>
                    <Loader2 className="spin" size={17} />
                    Uploading PDF...
                  </>
                ) : (
                  <>
                    <Upload size={17} />
                    Upload Resume PDF
                  </>
                )}

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handlePDFUpload}
                  disabled={uploading || loading}
                  hidden
                />
              </label>
            </div>
          </div>

          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Upload your PDF or paste your complete resume here..."
            rows={15}
            disabled={uploading}
          />

          <div className="textarea-footer">
            <span>{resumeText.trim().length} characters</span>
            <span>{resumeText.trim() ? "Resume added" : "Awaiting resume"}</span>
          </div>
        </div>

        <div className="input-card">
          <div className="card-heading">
            <div className="heading-icon">
              <BriefcaseBusiness />
            </div>
            <div>
              <h2>Job Description</h2>
              <p>Paste the target role requirements</p>
            </div>
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder={`Paste the job description here...\n\nExample:\nWe are looking for a Full Stack Developer.\nRequired skills:\nReact, Node.js, MongoDB, SQL, REST APIs, Docker and AWS...`}
            rows={15}
          />

          <div className="textarea-footer">
            <span>{jobDescription.trim().length} characters</span>
            <span>
              {jobDescription.trim() ? "Job details added" : "Awaiting description"}
            </span>
          </div>
        </div>
      </section>

      <div className="action-area">
        <button
          type="button"
          className="analyze-button"
          onClick={analyzeResume}
          disabled={loading || uploading}
        >
          {loading ? (
            <>
              <Loader2 className="spin" size={20} />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={19} />
              Analyze My Resume
            </>
          )}
        </button>

        <button
          type="button"
          className="reset-button"
          onClick={() =>
            navigate("/rewriter", {
              state: { text: resumeText, jobDescription }
            })
          }
          disabled={loading || uploading}
        >
          <Wand2 size={17} />
          AI Rewrite
        </button>

        <button
          type="button"
          className="reset-button"
          onClick={resetForm}
          disabled={loading || uploading}
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

      {loading && (
        <div className="loading-card">
          <Loader2 className="spin" size={30} />
          <h3>Running semantic ATS analysis...</h3>
          <p>Checking concept overlap, contextual skills, and role alignment.</p>
        </div>
      )}

      {result && !loading && (
        <section className="results-section">
          <div className="results-heading">
            <div>
              <div className="result-label">
                <Zap size={16} />
                ANALYSIS COMPLETE
              </div>
              <h2>Your ATS Analysis Report</h2>
              <p>
                Detected Target Role:{" "}
                <strong className="role-highlight">
                  {result.detectedRole || "General Software Role"}
                </strong>
                {isAuthenticated && result.analysisId
                  ? " • Saved to your Dashboard"
                  : ""}
              </p>
            </div>
          </div>

          <div className="result-top-grid">
            <div className="result-card score-card">
              <h3>Resume Compatibility</h3>
              <ScoreCircle score={score} />
              <p className="score-message">
                {score >= 75
                  ? "Strong compatibility with this job description."
                  : score >= 50
                    ? "Moderate compatibility. Targeted improvements will help."
                    : "Your resume needs optimization for this target role."}
              </p>
              <span className="score-disclaimer">
                Combines keyword, semantic, contextual skill, structure &amp; length scoring.
              </span>
            </div>

            <div className="result-card breakdown-card">
              <h3>Score Breakdown</h3>

              {breakdownItems.map((item) => {
                const value = Number(item.value ?? 0);
                const safeValue = Math.min(Math.max(value, 0), 100);

                return (
                  <div className="breakdown-item" key={item.label}>
                    <div className="breakdown-label">
                      <span>{item.label}</span>
                      <strong>{value}%</strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${safeValue}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="skills-grid three-col">
            <div className="result-card skills-card">
              <h3>
                <CheckCircle2 className="success-icon" />
                Matched Skills ({matchedSkills.length})
              </h3>
              <div className="tags-container">
                {matchedSkills.length > 0 ? (
                  matchedSkills.map((skill, index) => (
                    <span className="skill-tag matched" key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="empty-text">No matched skills found.</p>
                )}
              </div>
            </div>

            <div className="result-card skills-card">
              <h3>
                <Brain className="neutral-icon" size={20} />
                Contextual Skills ({contextualSkills.length})
              </h3>
              <div className="tags-container">
                {contextualSkills.length > 0 ? (
                  contextualSkills.map((skill, index) => (
                    <span className="skill-tag contextual" key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="empty-text">
                    No additional skills inferred from context.
                  </p>
                )}
              </div>
            </div>

            <div className="result-card skills-card">
              <h3>
                <AlertCircle className="warning-icon" />
                Missing Skills ({missingSkills.length})
              </h3>
              <div className="tags-container">
                {missingSkills.length > 0 ? (
                  missingSkills.map((skill, index) => (
                    <span className="skill-tag missing" key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="empty-text">No missing skills reported.</p>
                )}
              </div>
            </div>
          </div>

          {semanticMatches.length > 0 && (
            <div className="result-card keyword-card">
              <h3>
                <Brain size={20} />
                Semantic Concept Matches ({semanticMatches.length})
              </h3>
              <div className="semantic-grid">
                {semanticMatches.map((match) => (
                  <div className="semantic-card" key={match.concept}>
                    <strong>{match.concept}</strong>
                    <p>
                      <span>Resume:</span> {match.resumeTerms.join(", ")}
                    </p>
                    <p>
                      <span>Job:</span> {match.jobTerms.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="skills-grid">
            <div className="result-card">
              <h3>
                <Search size={19} />
                Matched Keywords ({matchedKeywords.length})
              </h3>
              <div className="tags-container">
                {matchedKeywords.length > 0 ? (
                  matchedKeywords.map((keyword, index) => (
                    <span className="keyword-tag" key={index}>
                      {keyword}
                    </span>
                  ))
                ) : (
                  <p className="empty-text">No matched keywords reported.</p>
                )}
              </div>
            </div>

            <div className="result-card">
              <h3>
                <AlertCircle size={19} className="warning-icon" />
                Missing Keywords ({missingKeywords.length})
              </h3>
              <div className="tags-container">
                {missingKeywords.length > 0 ? (
                  missingKeywords.map((keyword, index) => (
                    <span className="skill-tag missing" key={index}>
                      {keyword}
                    </span>
                  ))
                ) : (
                  <p className="empty-text">Strong keyword coverage!</p>
                )}
              </div>
            </div>
          </div>

          <div className="result-card suggestions-card">
            <div className="section-title-row">
              <h3>
                <Sparkles size={20} />
                Job-Specific Recommendations ({result.detectedRole})
              </h3>
              <button
                type="button"
                className="builder-btn primary small-btn"
                onClick={() =>
                  navigate("/rewriter", {
                    state: { text: resumeText, jobDescription }
                  })
                }
              >
                <Wand2 size={14} />
                Improve with AI Rewriter
              </button>
            </div>

            <div className="recommendations-list">
              {jobRecommendations.map((rec, index) => (
                <div key={index} className="recommendation-item">
                  <div className="recommendation-head">
                    <span className={`priority-badge ${rec.priority}`}>
                      {rec.priority.toUpperCase()}
                    </span>
                    <strong>{rec.category}</strong>
                  </div>
                  <p>{rec.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        <div className="footer-brand">
          <FileText size={19} />
          ResumeAI
        </div>
        <p>Build better resumes. Prepare for better opportunities.</p>
        <span>© 2026 ResumeAI. All rights reserved.</span>
      </footer>
    </main>
  );
}

export default Analyzer;
