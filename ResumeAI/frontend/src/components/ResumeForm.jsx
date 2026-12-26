import { Plus, Trash2 } from "lucide-react";

function ResumeForm({ resume, setResume }) {
  const handleChange = (field, value) => {
    setResume((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleItemChange = (section, index, field, value) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const addItem = (section, template) => {
    setResume((prev) => ({
      ...prev,
      [section]: [...prev[section], template]
    }));
  };

  const removeItem = (section, index) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="builder-form">
      <h2>Personal Information</h2>

      <input
        type="text"
        placeholder="Full Name"
        value={resume.fullName}
        onChange={(e) => handleChange("fullName", e.target.value)}
      />

      <input
        type="email"
        placeholder="Email Address"
        value={resume.email}
        onChange={(e) => handleChange("email", e.target.value)}
      />

      <input
        type="tel"
        placeholder="Phone Number"
        value={resume.phone}
        onChange={(e) => handleChange("phone", e.target.value)}
      />

      <input
        type="text"
        placeholder="Location (e.g., Bengaluru, India)"
        value={resume.location}
        onChange={(e) => handleChange("location", e.target.value)}
      />

      <input
        type="text"
        placeholder="LinkedIn URL"
        value={resume.linkedin}
        onChange={(e) => handleChange("linkedin", e.target.value)}
      />

      <input
        type="text"
        placeholder="GitHub URL"
        value={resume.github}
        onChange={(e) => handleChange("github", e.target.value)}
      />

      <textarea
        placeholder="Professional Summary"
        value={resume.summary}
        onChange={(e) => handleChange("summary", e.target.value)}
        rows={4}
      />

      <h2>Education</h2>
      {resume.education.map((item, index) => (
        <div key={index} className="builder-item">
          <input
            type="text"
            placeholder="Degree (e.g., B.Tech in Computer Science)"
            value={item.degree}
            onChange={(e) =>
              handleItemChange("education", index, "degree", e.target.value)
            }
          />
          <input
            type="text"
            placeholder="Institution / University"
            value={item.institution}
            onChange={(e) =>
              handleItemChange("education", index, "institution", e.target.value)
            }
          />
          <div className="builder-row">
            <input
              type="text"
              placeholder="Year (e.g., 2022 - 2026)"
              value={item.year}
              onChange={(e) =>
                handleItemChange("education", index, "year", e.target.value)
              }
            />
            <input
              type="text"
              placeholder="CGPA / Percentage (optional)"
              value={item.cgpa || ""}
              onChange={(e) =>
                handleItemChange("education", index, "cgpa", e.target.value)
              }
            />
          </div>
          {resume.education.length > 1 && (
            <button
              type="button"
              className="remove-item"
              onClick={() => removeItem("education", index)}
            >
              <Trash2 size={14} />
              Remove Education
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="add-item"
        onClick={() =>
          addItem("education", { degree: "", institution: "", year: "", cgpa: "" })
        }
      >
        <Plus size={16} />
        Add Education
      </button>

      <h2>Technical Skills</h2>
      <textarea
        placeholder="Comma-separated skills (e.g., JavaScript, React, Node.js, MongoDB, Python)"
        value={resume.skills}
        onChange={(e) => handleChange("skills", e.target.value)}
        rows={3}
      />

      <h2>Projects</h2>
      {resume.projects.map((item, index) => (
        <div key={index} className="builder-item">
          <input
            type="text"
            placeholder="Project Title"
            value={item.name}
            onChange={(e) =>
              handleItemChange("projects", index, "name", e.target.value)
            }
          />
          <input
            type="text"
            placeholder="Technologies (comma-separated, e.g., React, Node.js, MongoDB)"
            value={item.technologies || ""}
            onChange={(e) =>
              handleItemChange("projects", index, "technologies", e.target.value)
            }
          />
          <textarea
            placeholder="Project Description & Key Achievements"
            value={item.description}
            onChange={(e) =>
              handleItemChange("projects", index, "description", e.target.value)
            }
            rows={3}
          />
          {resume.projects.length > 1 && (
            <button
              type="button"
              className="remove-item"
              onClick={() => removeItem("projects", index)}
            >
              <Trash2 size={14} />
              Remove Project
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="add-item"
        onClick={() =>
          addItem("projects", { name: "", technologies: "", description: "" })
        }
      >
        <Plus size={16} />
        Add Project
      </button>

      <h2>Experience</h2>
      {resume.experience.map((item, index) => (
        <div key={index} className="builder-item">
          <input
            type="text"
            placeholder="Role / Job Title"
            value={item.role}
            onChange={(e) =>
              handleItemChange("experience", index, "role", e.target.value)
            }
          />
          <div className="builder-row">
            <input
              type="text"
              placeholder="Company Name"
              value={item.company}
              onChange={(e) =>
                handleItemChange("experience", index, "company", e.target.value)
              }
            />
            <input
              type="text"
              placeholder="Duration (e.g., Jun 2025 - Aug 2025)"
              value={item.duration || ""}
              onChange={(e) =>
                handleItemChange("experience", index, "duration", e.target.value)
              }
            />
          </div>
          <textarea
            placeholder="Responsibilities & Measurable Impact"
            value={item.description}
            onChange={(e) =>
              handleItemChange("experience", index, "description", e.target.value)
            }
            rows={3}
          />
          {resume.experience.length > 1 && (
            <button
              type="button"
              className="remove-item"
              onClick={() => removeItem("experience", index)}
            >
              <Trash2 size={14} />
              Remove Experience
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="add-item"
        onClick={() =>
          addItem("experience", {
            role: "",
            company: "",
            duration: "",
            description: ""
          })
        }
      >
        <Plus size={16} />
        Add Experience
      </button>
    </div>
  );
}

export default ResumeForm;
