import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FileText,
  Download,
  Save,
  Edit,
  Trash2,
  Plus,
  Loader2,
  RefreshCw,
  Sparkles,
  Wand2
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../api";
import ResumeForm from "../components/ResumeForm";
import ResumePreview from "../components/ResumePreview";

const createInitialResume = () => ({
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  summary: "",
  education: [{ degree: "", institution: "", year: "", cgpa: "" }],
  skills: "",
  projects: [{ name: "", technologies: "", description: "" }],
  experience: [{ role: "", company: "", duration: "", description: "" }]
});

const parseCsv = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const resumeToPlainText = (resume) => {
  const sections = [];

  if (resume.fullName || resume.email || resume.phone || resume.location) {
    sections.push(
      [resume.fullName, resume.email, resume.phone, resume.location]
        .filter(Boolean)
        .join(" | ")
    );
  }

  if (resume.summary?.trim()) {
    sections.push(`Summary\n${resume.summary.trim()}`);
  }

  const educationLines = resume.education
    .filter((item) => item.degree || item.institution || item.year || item.cgpa)
    .map((item) =>
      [item.degree, item.institution, item.year, item.cgpa ? `CGPA: ${item.cgpa}` : ""]
        .filter(Boolean)
        .join(" - ")
    );
  if (educationLines.length) {
    sections.push(`Education\n${educationLines.join("\n")}`);
  }

  const skillList = parseCsv(resume.skills);
  if (skillList.length) {
    sections.push(`Skills\n${skillList.join(", ")}`);
  }

  const projectLines = resume.projects
    .filter((item) => item.name || item.description || item.technologies)
    .map((item) =>
      [
        item.name,
        item.technologies ? `(${item.technologies})` : "",
        item.description
      ]
        .filter(Boolean)
        .join(" ")
    );
  if (projectLines.length) {
    sections.push(`Projects\n${projectLines.join("\n")}`);
  }

  const experienceLines = resume.experience
    .filter((item) => item.role || item.company || item.duration || item.description)
    .map((item) =>
      [item.role, item.company, item.duration, item.description]
        .filter(Boolean)
        .join(" - ")
    );
  if (experienceLines.length) {
    sections.push(`Experience\n${experienceLines.join("\n")}`);
  }

  return sections.join("\n\n");
};

const formatResumeData = (data) => ({
  fullName: data.personalInfo?.fullName || "",
  email: data.personalInfo?.email || "",
  phone: data.personalInfo?.phone || "",
  location: data.personalInfo?.location || "",
  linkedin: data.personalInfo?.linkedin || "",
  github: data.personalInfo?.github || "",
  summary: data.personalInfo?.summary || "",

  education: data.education?.length
    ? data.education.map((item) => ({
        degree: item.degree || "",
        institution: item.institution || "",
        year: item.year || "",
        cgpa: item.cgpa || ""
      }))
    : [{ degree: "", institution: "", year: "", cgpa: "" }],

  skills: (data.skills || []).join(", "),

  projects: data.projects?.length
    ? data.projects.map((item) => ({
        name: item.title || "",
        technologies: (item.technologies || []).join(", "),
        description: item.description || ""
      }))
    : [{ name: "", technologies: "", description: "" }],

  experience: data.experience?.length
    ? data.experience.map((item) => ({
        role: item.role || "",
        company: item.company || "",
        duration: item.duration || "",
        description: item.description || ""
      }))
    : [{ role: "", company: "", duration: "", description: "" }]
});

function ResumeBuilder() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEditId = location.state?.editId || null;

  const [resume, setResume] = useState(createInitialResume);
  const [savedResumes, setSavedResumes] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const prepareResumeData = () => ({
    title: resume.fullName?.trim()
      ? `${resume.fullName.trim()}'s Resume`
      : "My Resume",

    personalInfo: {
      fullName: resume.fullName.trim(),
      email: resume.email.trim(),
      phone: resume.phone.trim(),
      location: resume.location.trim(),
      linkedin: resume.linkedin.trim(),
      github: resume.github.trim(),
      summary: resume.summary.trim()
    },

    education: resume.education
      .filter((item) => item.degree || item.institution || item.year || item.cgpa)
      .map((item) => ({
        degree: item.degree.trim(),
        institution: item.institution.trim(),
        year: item.year.trim(),
        cgpa: (item.cgpa || "").trim()
      })),

    skills: parseCsv(resume.skills),

    projects: resume.projects
      .filter((item) => item.name || item.description || item.technologies)
      .map((project) => ({
        title: project.name.trim(),
        description: project.description.trim(),
        technologies: parseCsv(project.technologies)
      })),

    experience: resume.experience
      .filter((item) => item.role || item.company || item.duration || item.description)
      .map((item) => ({
        role: item.role.trim(),
        company: item.company.trim(),
        duration: (item.duration || "").trim(),
        description: item.description.trim()
      }))
  });

  const loadResumes = useCallback(async () => {
    try {
      const response = await api.get("/resumes");
      setSavedResumes(response.data?.data || []);
      setFetchError("");
    } catch (error) {
      console.error("Fetch Resumes Error:", error);
      setFetchError(
        error.response?.data?.message ||
          "Unable to load saved resumes. Check backend and MongoDB."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get("/resumes")
      .then((response) => {
        if (!active) return;
        const list = response.data?.data || [];
        setSavedResumes(list);
        setFetchError("");

        if (initialEditId) {
          const match = list.find((item) => item._id === initialEditId);
          if (match) {
            setResume(formatResumeData(match));
            setEditingId(match._id);
          }
        }
      })
      .catch((error) => {
        if (!active) return;
        console.error("Fetch Resumes Error:", error);
        setFetchError(
          error.response?.data?.message ||
            "Unable to load saved resumes. Check backend and MongoDB."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialEditId]);

  const handleSaveResume = async () => {
    if (!resume.fullName.trim() && !resume.email.trim()) {
      toast.error("Please enter at least your name or email before saving.");
      return;
    }

    setSaving(true);

    try {
      const resumeData = prepareResumeData();

      if (editingId) {
        await api.put(`/resumes/${editingId}`, resumeData);
        toast.success("Resume updated successfully!");
      } else {
        const response = await api.post("/resumes", resumeData);
        setEditingId(response.data?.data?._id || null);
        toast.success("Resume saved to your account!");
      }

      await loadResumes();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save resume."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEditResume = async (id) => {
    try {
      const response = await api.get(`/resumes/${id}`);
      setResume(formatResumeData(response.data.data));
      setEditingId(id);
      toast.success("Resume loaded for editing.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load this resume."
      );
    }
  };

  const handleDeleteResume = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resume?")) return;

    try {
      await api.delete(`/resumes/${id}`);
      if (editingId === id) {
        setEditingId(null);
        setResume(createInitialResume());
      }
      toast.success("Resume deleted successfully!");
      await loadResumes();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete resume."
      );
    }
  };

  const handleAnalyzeCurrent = () => {
    const text = resumeToPlainText(resume);
    if (!text.trim()) {
      toast.error("Add some resume content first to analyze it.");
      return;
    }
    navigate("/", { state: { resumeText: text } });
  };

  const handleRewriteSummary = () => {
    const text = resume.summary.trim() || resumeToPlainText(resume);
    navigate("/rewriter", { state: { text } });
  };

  return (
    <div className="resume-builder-page">
      <header className="builder-navbar no-print">
        <h1>
          <FileText size={24} />
          ResumeAI Builder
          {editingId && <span className="editing-badge">Editing</span>}
        </h1>

        <div className="builder-actions">
          <button
            type="button"
            className="builder-btn secondary"
            onClick={() => {
              setResume(createInitialResume());
              setEditingId(null);
              toast.success("Started a new resume.");
            }}
          >
            <Plus size={16} />
            New Resume
          </button>

          <button
            type="button"
            className="builder-btn secondary"
            onClick={handleRewriteSummary}
          >
            <Wand2 size={16} />
            AI Rewrite
          </button>

          <button
            type="button"
            className="builder-btn secondary"
            onClick={handleAnalyzeCurrent}
          >
            <Sparkles size={16} />
            Check ATS Score
          </button>

          <button
            type="button"
            className="builder-btn primary"
            onClick={() => window.print()}
          >
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </header>

      <div className="builder-layout">
        <div className="builder-editor no-print">
          <ResumeForm resume={resume} setResume={setResume} />

          <button
            type="button"
            className="save-resume-btn"
            onClick={handleSaveResume}
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="spin" size={18} />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                {editingId ? "Update Resume" : "Save Resume"}
              </>
            )}
          </button>
        </div>

        <div className="builder-preview">
          <h2 className="no-print">Live Resume Preview</h2>
          <ResumePreview resume={resume} />
        </div>
      </div>

      <section className="saved-resumes-section no-print">
        <div className="saved-resumes-header">
          <h2>My Saved Resumes ({savedResumes.length})</h2>
          <button
            type="button"
            className="builder-btn secondary"
            onClick={() => {
              setLoading(true);
              loadResumes();
            }}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            Refresh
          </button>
        </div>

        {fetchError && (
          <div className="builder-error-banner">
            <span>{fetchError}</span>
          </div>
        )}

        {loading ? (
          <p className="empty-text">Loading saved resumes...</p>
        ) : savedResumes.length === 0 ? (
          <p className="empty-text">
            No saved resumes yet. Fill in your details and click &quot;Save Resume&quot;.
          </p>
        ) : (
          <div className="saved-resumes-grid">
            {savedResumes.map((item) => (
              <div
                key={item._id}
                className={`saved-resume-card ${
                  editingId === item._id ? "is-editing" : ""
                }`}
              >
                <h3>{item.title || "My Resume"}</h3>
                <p>{item.personalInfo?.email || "No email added"}</p>
                <p className="saved-resume-date">
                  Updated:{" "}
                  {item.updatedAt
                    ? new Date(item.updatedAt).toLocaleDateString()
                    : "Recently"}
                </p>

                <div className="saved-resume-actions">
                  <button
                    type="button"
                    className="card-btn edit"
                    onClick={() => handleEditResume(item._id)}
                  >
                    <Edit size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="card-btn delete"
                    onClick={() => handleDeleteResume(item._id)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ResumeBuilder;
