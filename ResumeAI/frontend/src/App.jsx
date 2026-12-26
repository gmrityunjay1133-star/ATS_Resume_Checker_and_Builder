import { useState } from "react";
import ResumeBuilder from "./pages/ResumeBuilder";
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
  Upload
} from "lucide-react";

import toast, { Toaster } from "react-hot-toast";
import api from "./api";

function getScoreColor(score) {
  if (score >= 75) return "#16a34a";
  if (score >= 50) return "#d97706";
  return "#dc2626";
}

function ScoreCircle({ score }) {
  const safeScore = Math.min(Math.max(score, 0), 100);
  const color = getScoreColor(score);

  return (
    <div
      className="score-circle"
      style={{
        background: `conic-gradient(${color} ${safeScore * 3.6}deg, #e5e7eb 0deg)`
      }}
    >
      <div className="score-inner">
        <h2>{score}%</h2>
        <span>ATS Score</span>
      </div>
    </div>
  );
}

function Navbar({ activePage, setActivePage }) {
  return (
    <header className="navbar no-print">
      <button
        type="button"
        className="brand brand-button"
        onClick={() => setActivePage("analyzer")}
      >
        <div className="brand-icon">
          <FileText size={23} />
        </div>
        <span>
          Resume<span className="brand-highlight">AI</span>
        </span>
      </button>

      <nav className="nav-right">
        <button
          type="button"
          onClick={() => setActivePage("analyzer")}
          className={`nav-page-button ${activePage === "analyzer" ? "active" : ""}`}
        >
          <Sparkles size={16} />
          ATS Analyzer
        </button>

        <button
          type="button"
          onClick={() => setActivePage("builder")}
          className={`nav-page-button ${activePage === "builder" ? "active" : ""}`}
        >
          <FileText size={16} />
          Resume Builder
        </button>
      </nav>
    </header>
  );
}

function App() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activePage, setActivePage] = useState("analyzer");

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
      toast.success("Resume analyzed successfully!");
    } catch (error) {
      console.error("ATS Analysis Error:", error);

      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to analyze resume. Check your backend connection.";

      toast.error(message);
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

  const handleSendToAnalyzer = (text) => {
    setResumeText(text);
    setResult(null);
    setActivePage("analyzer");
    toast.success("Resume loaded into ATS Analyzer. Paste a job description to analyze!");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const score = Number(result?.score ?? 0);
  const breakdown = result?.breakdown || {};

  const breakdownItems = [
    { label: "Keyword Match", value: breakdown.keyword },
    { label: "Skills Match", value: breakdown.skills },
    { label: "Resume Structure", value: breakdown.structure },
    { label: "Resume Length", value: breakdown.length }
  ];

  const matchedSkills = result?.matchedSkills || [];
  const missingSkills = result?.missingSkills || [];
  const matchedKeywords = result?.matchedKeywords || [];
  const suggestions = result?.suggestions || [];

  return (
    <div className="app">
      <Toaster position="bottom-right" />
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      {activePage === "builder" ? (
        <ResumeBuilder onSendToAnalyzer={handleSendToAnalyzer} />
      ) : (
        <main className="main-container">
          <section className="hero">
            <div className="hero-badge">
              <Sparkles size={15} />
              SMART ATS RESUME ANALYZER
            </div>

            <h1>
              Make Your Resume
              <span> Stand Out.</span>
            </h1>

            <p>
              Analyze your resume against a job description.
              Discover missing skills, improve keyword matching
              and prepare for your next opportunity.
            </p>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon purple">
                <Target />
              </div>
              <div>
                <h3>ATS Analysis</h3>
                <p>Resume compatibility</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                <Search />
              </div>
              <div>
                <h3>Keyword Matching</h3>
                <p>Identify relevant keywords</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <TrendingUp />
              </div>
              <div>
                <h3>Smart Insights</h3>
                <p>Actionable suggestions</p>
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
                <div className="heading-icon job-icon">
                  <BriefcaseBusiness />
                </div>
                <div>
                  <h2>Job Description</h2>
                  <p>Paste the job requirements</p>
                </div>
              </div>

              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder={`Paste the job description here...\n\nExample:\nWe are looking for a Software Developer.\nRequired skills:\nPython, JavaScript, React, Node.js,\nMongoDB, SQL and Data Structures...`}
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
              <h3>Analyzing your resume...</h3>
              <p>Checking skills, keywords and resume structure.</p>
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
                  <p>Here is how your resume compares with the job description.</p>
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
                        ? "Moderate compatibility. Some improvements may help."
                        : "Your resume needs improvement for this role."}
                  </p>
                  <span className="score-disclaimer">
                    Indicative score based on this analyzer&apos;s rules.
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

              <div className="skills-grid">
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

              <div className="result-card keyword-card">
                <h3>
                  <Search size={20} />
                  Matched Keywords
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

              <div className="result-card suggestions-card">
                <h3>
                  <Sparkles size={20} />
                  Improvement Suggestions
                </h3>

                {suggestions.length > 0 ? (
                  <ul>
                    {suggestions.map((suggestion, index) => (
                      <li key={index}>
                        <CheckCircle2 size={17} />
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-text">
                    No additional suggestions were returned by the analyzer.
                  </p>
                )}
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
      )}
    </div>
  );
}

export default App;
