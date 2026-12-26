import natural from "natural";

const tokenizer = new natural.WordTokenizer();

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "are", "you", "your",
  "our", "this", "that", "from", "have", "will", "can",
  "able", "to", "of", "in", "on", "a", "an", "is",
  "we", "should", "be", "as", "or", "by", "their",
  "into", "more", "also", "who", "they", "them", "its",
  "such", "other", "all", "not", "but", "has", "was",
  "were", "been", "being", "had", "does", "did", "may",
  "must", "looking", "required", "preferred", "plus",
  "candidate", "role", "position", "job", "etc", "about",
  "strong", "good", "excellent", "knowledge", "understanding",
  "experience", "experienced", "years", "year", "work", "working",
  "team", "using", "skill", "skills", "responsibilities", "ability"
]);

// Skill patterns handle word boundaries properly even for symbols like C++, C#, Node.js.
const SKILLS = [
  { name: "JavaScript", pattern: /\bjavascript\b/i },
  { name: "TypeScript", pattern: /\btypescript\b/i },
  { name: "Python", pattern: /\bpython\b/i },
  { name: "Java", pattern: /\bjava\b/i },
  { name: "C++", pattern: /(?:^|[^\w+#])c\+\+(?=$|[^\w+#])/i },
  { name: "C#", pattern: /(?:^|[^\w+#])c#(?=$|[^\w+#])/i },
  { name: "React", pattern: /\breact(?:\.?js)?\b/i },
  { name: "Next.js", pattern: /\bnext\.?js\b/i },
  { name: "Node.js", pattern: /\bnode\.?js\b/i },
  { name: "Express", pattern: /\bexpress(?:\.?js)?\b/i },
  { name: "MongoDB", pattern: /\bmongodb\b/i },
  { name: "SQL", pattern: /\bsql\b/i },
  { name: "PostgreSQL", pattern: /\bpostgresql\b|\bpostgres\b/i },
  { name: "MySQL", pattern: /\bmysql\b/i },
  { name: "Machine Learning", pattern: /\bmachine learning\b/i },
  { name: "Deep Learning", pattern: /\bdeep learning\b/i },
  { name: "Artificial Intelligence", pattern: /\bartificial intelligence\b|\bai\b/i },
  { name: "Data Structures and Algorithms", pattern: /\bdata structures?\s+(?:and|&)\s+algorithms?\b|\bdsa\b/i },
  { name: "Data Structures", pattern: /\bdata structures?\b/i },
  { name: "Algorithms", pattern: /\balgorithms?\b/i },
  { name: "HTML", pattern: /\bhtml5?\b/i },
  { name: "CSS", pattern: /\bcss3?\b/i },
  { name: "Tailwind", pattern: /\btailwind(?:\s*css)?\b/i },
  { name: "Git", pattern: /\bgit\b/i },
  { name: "GitHub", pattern: /\bgithub\b/i },
  { name: "REST API", pattern: /\brest(?:ful)?\s+apis?\b/i },
  { name: "Communication", pattern: /\bcommunication\b/i },
  { name: "Problem Solving", pattern: /\bproblem[\s-]solving\b/i },
  { name: "Data Analysis", pattern: /\bdata analysis\b/i },
  { name: "NumPy", pattern: /\bnumpy\b/i },
  { name: "Pandas", pattern: /\bpandas\b/i },
  { name: "TensorFlow", pattern: /\btensorflow\b/i },
  { name: "PyTorch", pattern: /\bpytorch\b/i },
  { name: "Flask", pattern: /\bflask\b/i },
  { name: "Django", pattern: /\bdjango\b/i },
  { name: "Docker", pattern: /\bdocker\b/i },
  { name: "AWS", pattern: /\baws\b/i }
];

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\w\s.+#&-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text) {
  return tokenizer
    .tokenize(normalize(text))
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function findSkills(text) {
  const found = SKILLS
    .filter((skill) => skill.pattern.test(text))
    .map((skill) => skill.name);

  // Avoid counting individual components when the combined skill is already detected.
  if (found.includes("Data Structures and Algorithms")) {
    return found.filter(
      (skill) => skill !== "Data Structures" && skill !== "Algorithms"
    );
  }

  return found;
}

function getKeywords(jobDescription) {
  const words = tokenize(jobDescription);
  const frequency = {};

  words.forEach((word) => {
    if (word.length > 2) {
      frequency[word] = (frequency[word] || 0) + 1;
    }
  });

  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([word]) => word);
}

function sectionScore(resume) {
  const sections = [
    /\beducation\b|\bb\.?\s?tech\b|\bbachelor\b|\bdegree\b/i,
    /\bskills\b/i,
    /\bprojects?\b/i,
    /\bexperience\b|\binternship\b/i,
    /\bsummary\b|\bobjective\b/i
  ];

  const count = sections.filter((regex) => regex.test(resume)).length;
  return (count / sections.length) * 100;
}

export function analyzeResume(resumeText, jobDescription) {
  if (!resumeText?.trim() || !jobDescription?.trim()) {
    throw new Error("Resume text and job description are required.");
  }

  const resume = normalize(resumeText);
  const job = normalize(jobDescription);

  const jobSkills = findSkills(job);
  const resumeSkills = findSkills(resume);

  const matchedSkills = jobSkills.filter((skill) =>
    resumeSkills.includes(skill)
  );
  const missingSkills = jobSkills.filter(
    (skill) => !resumeSkills.includes(skill)
  );

  const keywords = getKeywords(jobDescription);
  const resumeTokens = new Set(tokenize(resume));

  const matchedKeywords = keywords.filter((keyword) =>
    resumeTokens.has(keyword)
  );

  const keywordScore = keywords.length
    ? (matchedKeywords.length / keywords.length) * 100
    : 0;

  // If the job description contains no recognized skills from our list,
  // avoid unfairly penalizing the resume with a 0% skill score.
  const skillScore = jobSkills.length
    ? (matchedSkills.length / jobSkills.length) * 100
    : keywordScore;

  const structureScore = sectionScore(resumeText);

  const wordCount = tokenize(resumeText).length;
  const lengthScore =
    wordCount >= 150 && wordCount <= 900
      ? 100
      : wordCount >= 80 && wordCount <= 1200
        ? 70
        : 40;

  const finalScore = jobSkills.length
    ? Math.round(
        keywordScore * 0.5 +
          skillScore * 0.25 +
          structureScore * 0.15 +
          lengthScore * 0.1
      )
    : Math.round(
        keywordScore * 0.75 + structureScore * 0.15 + lengthScore * 0.1
      );

  const lengthSuggestion =
    wordCount < 150
      ? "Add more relevant details about your projects, education, and achievements."
      : wordCount > 900
        ? "Your resume is quite long. Trim less relevant details and keep bullet points concise."
        : "Good resume length. Focus on measurable achievements and impact.";

  return {
    score: finalScore,

    breakdown: {
      keyword: Math.round(keywordScore),
      keywords: Math.round(keywordScore),
      skills: Math.round(skillScore),
      structure: Math.round(structureScore),
      length: lengthScore
    },

    matchedSkills,
    missingSkills,
    matchedKeywords,

    suggestions: [
      ...missingSkills.map(
        (skill) => `Highlight your ${skill} experience if you have it.`
      ),

      structureScore < 100
        ? "Add clearly labeled resume sections, including summary, education, skills, projects, and experience."
        : "Your resume contains the main expected sections.",

      lengthSuggestion
    ]
  };
}
