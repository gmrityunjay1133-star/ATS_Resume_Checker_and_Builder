function ResumePreview({ resume }) {
  const skills = String(resume.skills || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  const educationItems = (resume.education || []).filter(
    (item) => item.degree || item.institution || item.year || item.cgpa
  );

  const projectItems = (resume.projects || []).filter(
    (item) => item.name || item.description || item.technologies
  );

  const experienceItems = (resume.experience || []).filter(
    (item) => item.role || item.company || item.duration || item.description
  );

  return (
    <div className="resume-paper" id="resume-preview">
      <header className="resume-header">
        <h1>{resume.fullName || "Your Name"}</h1>

        {(resume.email || resume.phone || resume.location) && (
          <p>
            {[resume.email, resume.phone, resume.location]
              .filter(Boolean)
              .join(" | ")}
          </p>
        )}

        {(resume.linkedin || resume.github) && (
          <p>
            {[resume.linkedin, resume.github].filter(Boolean).join(" | ")}
          </p>
        )}
      </header>

      {resume.summary && (
        <section>
          <h2>Professional Summary</h2>
          <p>{resume.summary}</p>
        </section>
      )}

      {educationItems.length > 0 && (
        <section>
          <h2>Education</h2>

          {educationItems.map((item, index) => (
            <div key={index} className="preview-item">
              <div className="preview-item-header">
                <strong>{item.degree}</strong>
                {item.year && <span>{item.year}</span>}
              </div>
              {item.institution && <p>{item.institution}</p>}
              {item.cgpa && <p>CGPA / Score: {item.cgpa}</p>}
            </div>
          ))}
        </section>
      )}

      {skills.length > 0 && (
        <section>
          <h2>Technical Skills</h2>
          <p>{skills.join(" • ")}</p>
        </section>
      )}

      {projectItems.length > 0 && (
        <section>
          <h2>Projects</h2>

          {projectItems.map((item, index) => (
            <div key={index} className="preview-item">
              <div className="preview-item-header">
                <strong>{item.name}</strong>
                {item.technologies && (
                  <span className="preview-tech">{item.technologies}</span>
                )}
              </div>
              {item.description && (
                <p className="preview-description">{item.description}</p>
              )}
            </div>
          ))}
        </section>
      )}

      {experienceItems.length > 0 && (
        <section>
          <h2>Experience</h2>

          {experienceItems.map((item, index) => (
            <div key={index} className="preview-item">
              <div className="preview-item-header">
                <strong>{item.role}</strong>
                {item.duration && <span>{item.duration}</span>}
              </div>
              {item.company && <p>{item.company}</p>}
              {item.description && (
                <p className="preview-description">{item.description}</p>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

export default ResumePreview;
