import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Sparkles,
  TrendingUp,
  Award,
  BarChart3,
  Plus,
  Trash2,
  Edit,
  Wand2,
  AlertCircle,
  Loader2,
  RefreshCw,
  User as UserIcon,
  Check
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import { useAuth } from "../context/authContext";

function getScoreBadgeClass(score) {
  if (score >= 75) return "score-badge high";
  if (score >= 50) return "score-badge mid";
  return "score-badge low";
}

function Dashboard() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingRole, setEditingRole] = useState(false);
  const [targetRoleInput, setTargetRoleInput] = useState(user?.targetRole || "");

  const loadDashboard = useCallback(async () => {
    try {
      const response = await api.get("/dashboard");
      setDashboard(response.data?.data || null);
      setTargetRoleInput(response.data?.data?.user?.targetRole || "");
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get("/dashboard")
      .then((response) => {
        if (!active) return;
        setDashboard(response.data?.data || null);
        setTargetRoleInput(response.data?.data?.user?.targetRole || "");
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || "Unable to load your dashboard."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSaveRole = async () => {
    try {
      await updateProfile({ name: user?.name, targetRole: targetRoleInput });
      setEditingRole(false);
      toast.success("Target role updated!");
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update target role.");
    }
  };

  const handleDeleteResume = async (id) => {
    if (!window.confirm("Delete this saved resume?")) return;
    try {
      await api.delete(`/resumes/${id}`);
      toast.success("Resume deleted.");
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to delete resume.");
    }
  };

  const handleDeleteAnalysis = async (id) => {
    if (!window.confirm("Remove this analysis from your history?")) return;
    try {
      await api.delete(`/ats/history/${id}`);
      toast.success("Analysis removed.");
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to delete analysis.");
    }
  };

  if (loading) {
    return (
      <div className="route-loading">
        <Loader2 className="spin" size={28} />
        <p>Loading your personal dashboard...</p>
      </div>
    );
  }

  const stats = dashboard?.stats || {
    totalResumes: 0,
    totalScans: 0,
    averageScore: 0,
    bestScore: 0,
    averageSemantic: 0
  };
  const recentResumes = dashboard?.recentResumes || [];
  const recentAnalyses = dashboard?.recentAnalyses || [];
  const topSkillGaps = dashboard?.topSkillGaps || [];

  return (
    <main className="main-container dashboard-page">
      <section className="dashboard-header-card">
        <div className="dashboard-user-info">
          <div className="dashboard-avatar">
            <UserIcon size={26} />
          </div>
          <div>
            <h1>Welcome, {user?.name || "User"}</h1>
            <p className="dashboard-email">{user?.email}</p>
            <div className="target-role-row">
              {editingRole ? (
                <div className="target-role-edit">
                  <input
                    type="text"
                    value={targetRoleInput}
                    onChange={(e) => setTargetRoleInput(e.target.value)}
                    placeholder="e.g., Full Stack Developer"
                  />
                  <button
                    type="button"
                    className="builder-btn primary small-btn"
                    onClick={handleSaveRole}
                  >
                    <Check size={14} />
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <span className="role-pill">
                    Target Role: {user?.targetRole || "Not set"}
                  </span>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setEditingRole(true)}
                  >
                    Edit
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="dashboard-quick-actions">
          <button
            type="button"
            className="builder-btn primary"
            onClick={() => navigate("/")}
          >
            <Sparkles size={16} />
            Analyze Resume
          </button>
          <button
            type="button"
            className="builder-btn secondary"
            onClick={() => navigate("/builder")}
          >
            <Plus size={16} />
            Build Resume
          </button>
          <button
            type="button"
            className="builder-btn secondary"
            onClick={() => navigate("/rewriter")}
          >
            <Wand2 size={16} />
            AI Rewriter
          </button>
          <button
            type="button"
            className="builder-btn secondary"
            onClick={() => {
              setLoading(true);
              loadDashboard();
            }}
            title="Refresh dashboard"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </section>

      {error && (
        <div className="builder-error-banner">
          <span>{error}</span>
        </div>
      )}

      <section className="dashboard-stats-grid">
        <div className="dash-stat-card">
          <div className="stat-icon charcoal">
            <FileText size={20} />
          </div>
          <div>
            <span className="dash-stat-label">Saved Resumes</span>
            <h3>{stats.totalResumes}</h3>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-icon charcoal">
            <BarChart3 size={20} />
          </div>
          <div>
            <span className="dash-stat-label">ATS Scans</span>
            <h3>{stats.totalScans}</h3>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-icon charcoal">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="dash-stat-label">Avg. ATS Score</span>
            <h3>{stats.averageScore}%</h3>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-icon charcoal">
            <Award size={20} />
          </div>
          <div>
            <span className="dash-stat-label">Best Score</span>
            <h3>{stats.bestScore}%</h3>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-icon charcoal">
            <Sparkles size={20} />
          </div>
          <div>
            <span className="dash-stat-label">Avg. Semantic Match</span>
            <h3>{stats.averageSemantic}%</h3>
          </div>
        </div>
      </section>

      {topSkillGaps.length > 0 && (
        <section className="result-card dashboard-section">
          <h3>
            <AlertCircle className="warning-icon" size={19} />
            Most Frequent Skill Gaps Across Your Scans
          </h3>
          <div className="tags-container">
            {topSkillGaps.map((item) => (
              <span className="skill-tag missing" key={item.skill}>
                {item.skill} ({item.count}×)
              </span>
            ))}
          </div>
        </section>
      )}

      <div className="dashboard-two-col">
        <section className="result-card dashboard-section">
          <div className="section-title-row">
            <h3>
              <FileText size={19} />
              Your Saved Resumes ({recentResumes.length})
            </h3>
            <button
              type="button"
              className="builder-btn secondary small-btn"
              onClick={() => navigate("/builder")}
            >
              Open Builder
            </button>
          </div>

          {recentResumes.length === 0 ? (
            <p className="empty-text">
              No saved resumes yet. Create your first resume in the Builder!
            </p>
          ) : (
            <div className="dashboard-list">
              {recentResumes.map((resume) => (
                <div key={resume._id} className="dashboard-list-item">
                  <div>
                    <strong>{resume.title || "My Resume"}</strong>
                    <p>
                      {resume.personalInfo?.email || "No email"} • Updated{" "}
                      {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="dashboard-item-actions">
                    <button
                      type="button"
                      className="card-btn edit"
                      onClick={() =>
                        navigate("/builder", { state: { editId: resume._id } })
                      }
                    >
                      <Edit size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="card-btn delete"
                      onClick={() => handleDeleteResume(resume._id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="result-card dashboard-section">
          <div className="section-title-row">
            <h3>
              <BarChart3 size={19} />
              Recent ATS Scans ({recentAnalyses.length})
            </h3>
            <button
              type="button"
              className="builder-btn secondary small-btn"
              onClick={() => navigate("/")}
            >
              New Scan
            </button>
          </div>

          {recentAnalyses.length === 0 ? (
            <p className="empty-text">
              No ATS scans yet. Run your first analysis to track your progress!
            </p>
          ) : (
            <div className="dashboard-list">
              {recentAnalyses.map((scan) => (
                <div key={scan._id} className="dashboard-list-item">
                  <div>
                    <div className="scan-title-line">
                      <strong>{scan.detectedRole || "Software Role"}</strong>
                      <span className={getScoreBadgeClass(scan.score)}>
                        {scan.score}% ATS
                      </span>
                      <span className="semantic-mini-badge">
                        {scan.semanticScore ?? 0}% Semantic
                      </span>
                    </div>
                    <p>
                      {scan.matchedSkills?.length || 0} matched •{" "}
                      {scan.missingSkills?.length || 0} missing •{" "}
                      {new Date(scan.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="card-btn delete"
                    onClick={() => handleDeleteAnalysis(scan._id)}
                    title="Delete scan"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
