// Lightweight pure-JS tokenizer & stemmer (avoids `natural`'s SentimentAnalyzer
// pulling ESM-only `afinn-165` via require() in Vercel serverless runtimes).
function tokenizeText(text) {
  return String(text || "").match(/[a-z0-9]+/gi) || [];
}

function stemWord(word) {
  let w = String(word || "").toLowerCase();
  if (w.length <= 3) return w;
  w = w.replace(/ies$/, "y");
  w = w.replace(/(ss|es)$/, (m) => (m === "ss" ? "ss" : ""));
  w = w.replace(/ing$/, "");
  w = w.replace(/ed$/, "");
  w = w.replace(/ment$/, "");
  w = w.replace(/tion$/, "t");
  w = w.replace(/s$/, (m, idx, str) => (str[idx - 1] === "s" ? "s" : ""));
  return w;
}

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
  "team", "using", "skill", "skills", "responsibilities", "ability",
  "across", "build", "building", "seeking", "ideal", "join", "help"
]);

// Explicit skills + contextual patterns that infer skills from related concepts
const SKILLS = [
  {
    name: "JavaScript",
    pattern: /\bjavascript\b|\becmascript\b|\bes6\+?\b/i,
    context: /\bdom\b|\basync\/await\b|\bvanilla\s+js\b|\bmern\b|\bmean\b/i
  },
  {
    name: "TypeScript",
    pattern: /\btypescript\b/i,
    context: /\btyped\s+javascript\b|\b\.tsx?\b/i
  },
  {
    name: "Python",
    pattern: /\bpython\b/i,
    context: /\bdjango\b|\bflask\b|\bfastapi\b|\bpandas\b|\bnumpy\b|\bscikit-learn\b|\bpytorch\b/i
  },
  {
    name: "Java",
    pattern: /\bjava\b/i,
    context: /\bspring\s*boot\b|\bhibernate\b|\bmaven\b|\bgradle\b/i
  },
  {
    name: "C++",
    pattern: /(?:^|[^\w+#])c\+\+(?=$|[^\w+#])/i,
    context: /\bstl\b|\bcompetitive\s+programming\b/i
  },
  {
    name: "C#",
    pattern: /(?:^|[^\w+#])c#(?=$|[^\w+#])/i,
    context: /\b\.net\b|\basp\.net\b/i
  },
  {
    name: "React",
    pattern: /\breact(?:\.?js)?\b/i,
    context: /\bjsx\b|\bnext\.?js\b|\bredux\b|\bmern\b|\breact\s+hooks\b|\bvite\b/i
  },
  {
    name: "Next.js",
    pattern: /\bnext\.?js\b/i,
    context: /\bserver\s+components\b|\bssr\b|\bapp\s+router\b/i
  },
  {
    name: "Node.js",
    pattern: /\bnode\.?js\b/i,
    context: /\bmern\b|\bmean\b|\bexpress\b|\bnpm\b|\bevent\s+loop\b/i
  },
  {
    name: "Express",
    pattern: /\bexpress(?:\.?js)?\b/i,
    context: /\bmern\b|\bmean\b|\bnode(?:\.?js)?\s+middleware\b/i
  },
  {
    name: "MongoDB",
    pattern: /\bmongodb\b|\bmongoose\b/i,
    context: /\bmern\b|\bno[\s-]?sql\b|\bdocument\s+database\b|\bmongo\s+atlas\b/i
  },
  {
    name: "SQL",
    pattern: /\bsql\b/i,
    context: /\bpostgresql\b|\bpostgres\b|\bmysql\b|\bsqlite\b|\brelational\s+database\b|\brdbms\b/i
  },
  {
    name: "PostgreSQL",
    pattern: /\bpostgresql\b|\bpostgres\b/i,
    context: /\bpgadmin\b|\bsupabase\b/i
  },
  {
    name: "MySQL",
    pattern: /\bmysql\b/i,
    context: /\bmariadb\b|\blamp\b/i
  },
  {
    name: "Machine Learning",
    pattern: /\bmachine\s+learning\b|\bml\b/i,
    context: /\bscikit-learn\b|\brandom\s+forest\b|\bregression\b|\bclassification\b|\bmodel\s+training\b|\bxgboost\b/i
  },
  {
    name: "Deep Learning",
    pattern: /\bdeep\s+learning\b/i,
    context: /\bneural\s+networks?\b|\bcnn\b|\brnn\b|\btransformer\b|\bpytorch\b|\btensorflow\b/i
  },
  {
    name: "Artificial Intelligence",
    pattern: /\bartificial\s+intelligence\b|\bai\b/i,
    context: /\bllm\b|\bgenerative\s+ai\b|\bnlp\b|\bcomputer\s+vision\b|\brag\b|\bprompt\s+engineering\b/i
  },
  {
    name: "Data Structures and Algorithms",
    pattern: /\bdata\s+structures?\s+(?:and|&)\s+algorithms?\b|\bdsa\b/i,
    context: /\bleetcode\b|\bdynamic\s+programming\b|\bgraph\s+algorithms?\b|\btime\s+complexity\b/i
  },
  {
    name: "Data Structures",
    pattern: /\bdata\s+structures?\b/i,
    context: /\blinked\s+list\b|\bbinary\s+tree\b|\bhash\s*map\b/i
  },
  {
    name: "Algorithms",
    pattern: /\balgorithms?\b/i,
    context: /\bsorting\b|\bsearching\b|\brecursion\b/i
  },
  {
    name: "HTML",
    pattern: /\bhtml5?\b/i,
    context: /\bsemantic\s+markup\b|\bweb\s+accessibility\b/i
  },
  {
    name: "CSS",
    pattern: /\bcss3?\b/i,
    context: /\bflexbox\b|\bcss\s+grid\b|\bresponsive\s+design\b|\btailwind\b|\bsass\b/i
  },
  {
    name: "Tailwind",
    pattern: /\btailwind(?:\s*css)?\b/i,
    context: /\butility-first\s+css\b/i
  },
  {
    name: "Git",
    pattern: /\bgit\b/i,
    context: /\bversion\s+control\b|\bbranching\b|\bpull\s+requests?\b/i
  },
  {
    name: "GitHub",
    pattern: /\bgithub\b/i,
    context: /\bgithub\s+actions\b|\bopen\s+source\b/i
  },
  {
    name: "REST API",
    pattern: /\brest(?:ful)?\s+apis?\b/i,
    context: /\bhttp\s+endpoints?\b|\bjson\s+api\b|\bcrud\s+api\b|\bapi\s+integration\b|\bpostman\b/i
  },
  {
    name: "Authentication & Security",
    pattern: /\bjwt\b|\boauth2?\b|\bauthentication\b|\bauthorization\b/i,
    context: /\bbcrypt\b|\bprotected\s+routes?\b|\bsession\s+management\b|\brbac\b/i
  },
  {
    name: "CI/CD",
    pattern: /\bci\/cd\b|\bcontinuous\s+integration\b|\bcontinuous\s+deployment\b/i,
    context: /\bgithub\s+actions\b|\bjenkins\b|\bgitlab\s+ci\b|\bvercel\b|\bnetlify\b/i
  },
  {
    name: "Cloud Deployment",
    pattern: /\bcloud\s+deployment\b|\bserverless\b|\bvercel\b|\brender\b|\bheroku\b/i,
    context: /\baws\b|\bazure\b|\bgcp\b|\bcloud\s+functions?\b/i
  },
  {
    name: "Communication",
    pattern: /\bcommunication\b/i,
    context: /\bstakeholders?\b|\bpresentations?\b|\bdocumentation\b|\bcross-functional\b/i
  },
  {
    name: "Problem Solving",
    pattern: /\bproblem[\s-]solving\b/i,
    context: /\bdebugging\b|\btroubleshooting\b|\broot\s+cause\b|\boptimization\b/i
  },
  {
    name: "Data Analysis",
    pattern: /\bdata\s+analysis\b|\banalytics\b/i,
    context: /\bpandas\b|\btableau\b|\bpower\s*bi\b|\bexcel\b|\bvisualization\b/i
  },
  {
    name: "NumPy",
    pattern: /\bnumpy\b/i
  },
  {
    name: "Pandas",
    pattern: /\bpandas\b/i
  },
  {
    name: "TensorFlow",
    pattern: /\btensorflow\b|\bkeras\b/i
  },
  {
    name: "PyTorch",
    pattern: /\bpytorch\b/i
  },
  {
    name: "Flask",
    pattern: /\bflask\b/i
  },
  {
    name: "Django",
    pattern: /\bdjango\b/i
  },
  {
    name: "Docker",
    pattern: /\bdocker\b/i,
    context: /\bcontainers?\b|\bcontainerization\b|\bdockerfile\b/i
  },
  {
    name: "Kubernetes",
    pattern: /\bkubernetes\b|\bk8s\b/i,
    context: /\bcontainer\s+orchestration\b|\bhelm\b/i
  },
  {
    name: "AWS",
    pattern: /\baws\b|\bamazon\s+web\s+services\b/i,
    context: /\bec2\b|\bs3\b|\blambda\b|\brds\b|\bcloudfront\b/i
  },
  {
    name: "Testing",
    pattern: /\bunit\s+test(?:s|ing)?\b|\bjest\b|\bcypress\b|\bplaywright\b|\bpytest\b/i,
    context: /\bautomated\s+test(?:s|ing)?\b|\btdd\b|\bqa\b|\bintegration\s+test\b/i
  }
];

// Semantic concept clusters for matching equivalent phrases across resume and JD
const CONCEPT_GROUPS = {
  "software-engineering": [
    "develop", "developer", "engineer", "engineering", "build", "built",
    "architect", "implement", "implemented", "program", "programming", "code", "coding"
  ],
  "frontend-ui": [
    "frontend", "front-end", "ui", "ux", "interface", "responsive", "component",
    "react", "nextjs", "vue", "angular", "html", "css", "tailwind", "browser", "spa"
  ],
  "backend-api": [
    "backend", "back-end", "server", "api", "rest", "restful", "endpoint",
    "microservice", "express", "node", "nodejs", "django", "flask", "fastapi", "middleware"
  ],
  "database-storage": [
    "database", "db", "sql", "nosql", "mongodb", "mongoose", "postgres",
    "postgresql", "mysql", "redis", "schema", "query", "crud", "atlas"
  ],
  "cloud-devops": [
    "cloud", "deploy", "deployment", "devops", "docker", "kubernetes", "k8s",
    "aws", "azure", "gcp", "ci/cd", "pipeline", "vercel", "serverless", "container"
  ],
  "data-ai": [
    "ai", "ml", "machine", "learning", "deep", "model", "nlp", "llm", "data",
    "analytics", "pandas", "numpy", "pytorch", "tensorflow", "prediction", "neural"
  ],
  "security-auth": [
    "auth", "authentication", "authorization", "jwt", "oauth", "security",
    "encryption", "bcrypt", "token", "protected", "rbac", "session"
  ],
  "testing-quality": [
    "test", "testing", "qa", "quality", "jest", "cypress", "playwright",
    "pytest", "automation", "debug", "debugging", "verify", "verification"
  ],
  "performance-impact": [
    "optimize", "optimized", "optimization", "performance", "scale", "scalable",
    "scalability", "latency", "speed", "improve", "improved", "reduce", "reduced", "increase"
  ],
  "collaboration-leadership": [
    "team", "collaborate", "collaborated", "agile", "scrum", "lead", "led",
    "mentor", "stakeholder", "cross-functional", "communicate", "communication"
  ]
};

const ROLE_PROFILES = [
  {
    name: "Full Stack Developer",
    keywords: ["full stack", "fullstack", "mern", "mean", "frontend and backend", "end-to-end"],
    recommendedSkills: ["React", "Node.js", "Express", "MongoDB", "SQL", "REST API", "Git", "Authentication & Security"]
  },
  {
    name: "Frontend Developer",
    keywords: ["frontend", "front-end", "ui developer", "react developer", "web designer", "ux"],
    recommendedSkills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind", "Testing", "Git"]
  },
  {
    name: "Backend Developer",
    keywords: ["backend", "back-end", "api developer", "server-side", "node developer", "microservices"],
    recommendedSkills: ["Node.js", "Express", "REST API", "SQL", "MongoDB", "Authentication & Security", "Docker", "Testing"]
  },
  {
    name: "Data Science / ML Engineer",
    keywords: ["machine learning", "data scientist", "data science", "deep learning", "ml engineer", "ai engineer", "nlp"],
    recommendedSkills: ["Python", "Machine Learning", "Deep Learning", "Pandas", "NumPy", "TensorFlow", "PyTorch", "SQL"]
  },
  {
    name: "DevOps / Cloud Engineer",
    keywords: ["devops", "sre", "cloud engineer", "infrastructure", "ci/cd", "kubernetes", "terraform"],
    recommendedSkills: ["Docker", "Kubernetes", "AWS", "CI/CD", "Cloud Deployment", "Git", "GitHub"]
  },
  {
    name: "QA / Test Engineer",
    keywords: ["qa", "quality assurance", "test engineer", "sdet", "automation testing"],
    recommendedSkills: ["Testing", "JavaScript", "Python", "CI/CD", "Git", "Problem Solving"]
  }
];

const WEAK_VERBS = [
  "worked on", "helped with", "responsible for", "did", "made",
  "involved in", "assisted with", "handled"
];

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\w\s.+#&/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text) {
  return tokenizeText(normalize(text)).filter(
    (word) => word.length > 1 && !STOP_WORDS.has(word)
  );
}

function stemTokens(tokens) {
  return tokens.map((token) => stemWord(token));
}

function findSkillsWithContext(text) {
  const explicit = [];
  const contextual = [];

  for (const skill of SKILLS) {
    if (skill.pattern.test(text)) {
      explicit.push(skill.name);
    } else if (skill.context && skill.context.test(text)) {
      contextual.push(skill.name);
    }
  }

  const allFound = new Set([...explicit, ...contextual]);
  const dedupe = (list) => {
    if (allFound.has("Data Structures and Algorithms")) {
      return list.filter(
        (skill) => skill !== "Data Structures" && skill !== "Algorithms"
      );
    }
    return list;
  };

  return {
    explicit: dedupe(explicit),
    contextual: dedupe(contextual),
    all: dedupe([...explicit, ...contextual])
  };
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

function cosineSimilarity(vecA, vecB) {
  const keys = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const key of keys) {
    const a = vecA[key] || 0;
    const b = vecB[key] || 0;
    dot += a * b;
    magA += a * a;
    magB += b * b;
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function buildStemVector(tokens) {
  const vec = {};
  const stemmed = stemTokens(tokens);
  for (const s of stemmed) {
    vec[s] = (vec[s] || 0) + 1;
  }
  return vec;
}

function extractConcepts(tokens) {
  const tokenSet = new Set(tokens);
  const stemmedSet = new Set(stemTokens(tokens));
  const concepts = {};

  for (const [group, terms] of Object.entries(CONCEPT_GROUPS)) {
    const matched = terms.filter(
      (term) => tokenSet.has(term) || stemmedSet.has(stemWord(term))
    );
    if (matched.length > 0) {
      concepts[group] = matched;
    }
  }

  return concepts;
}

function computeSemanticMatch(resumeText, jobDescription) {
  const resumeTokens = tokenize(resumeText);
  const jobTokens = tokenize(jobDescription);

  const lexicalCosine = cosineSimilarity(
    buildStemVector(resumeTokens),
    buildStemVector(jobTokens)
  );

  const resumeConcepts = extractConcepts(resumeTokens);
  const jobConcepts = extractConcepts(jobTokens);

  const jobConceptKeys = Object.keys(jobConcepts);
  const matchedConceptKeys = jobConceptKeys.filter((k) => resumeConcepts[k]);

  const conceptOverlap = jobConceptKeys.length
    ? matchedConceptKeys.length / jobConceptKeys.length
    : lexicalCosine;

  const semanticMatches = matchedConceptKeys.map((key) => ({
    concept: key.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    resumeTerms: resumeConcepts[key].slice(0, 4),
    jobTerms: jobConcepts[key].slice(0, 4)
  }));

  const semanticScore = Math.round(
    Math.min(100, (lexicalCosine * 0.45 + conceptOverlap * 0.55) * 100)
  );

  return {
    semanticScore,
    semanticMatches
  };
}

function detectTargetRole(jobDescription) {
  const text = normalize(jobDescription);
  let best = { name: "General Software Role", score: 0, recommendedSkills: [] };

  for (const profile of ROLE_PROFILES) {
    let hits = 0;
    for (const kw of profile.keywords) {
      if (text.includes(kw)) hits += 2;
    }
    for (const skillName of profile.recommendedSkills) {
      const def = SKILLS.find((s) => s.name === skillName);
      if (def && def.pattern.test(text)) hits += 1;
    }
    if (hits > best.score) {
      best = {
        name: profile.name,
        score: hits,
        recommendedSkills: profile.recommendedSkills
      };
    }
  }

  return best;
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

function buildJobRecommendations({
  detectedRole,
  resumeText,
  missingSkills,
  contextualSkills,
  structureScore,
  wordCount,
  semanticScore
}) {
  const recs = [];
  const lower = resumeText.toLowerCase();

  if (missingSkills.length > 0) {
    recs.push({
      category: "Critical Skill Gap",
      priority: "high",
      message: `For ${detectedRole.name} roles, add truthful project or experience evidence for: ${missingSkills.slice(0, 5).join(", ")}.`
    });
  }

  if (contextualSkills.length > 0) {
    recs.push({
      category: "Contextual Visibility",
      priority: "medium",
      message: `We inferred ${contextualSkills.slice(0, 4).join(", ")} from context. Explicitly list them in your Skills section so strict ATS filters catch them.`
    });
  }

  const hasMetrics = /\b\d+%|\$\d+|\b\d+\s*(?:x|ms|s|users|requests|clients|projects|hours|days)\b/i.test(
    resumeText
  );
  if (!hasMetrics) {
    recs.push({
      category: "Quantified Impact",
      priority: "high",
      message: `Add measurable numbers to your ${detectedRole.name} bullet points (e.g., "Reduced API latency by 35%" or "Served 5,000+ monthly users").`
    });
  }

  const foundWeak = WEAK_VERBS.filter((verb) => lower.includes(verb));
  if (foundWeak.length > 0) {
    recs.push({
      category: "Stronger Action Verbs",
      priority: "medium",
      message: `Replace passive phrases (${foundWeak.slice(0, 3).map((v) => `"${v}"`).join(", ")}) with action verbs like "Architected", "Engineered", "Delivered", or "Optimized" — try the AI Rewriter.`
    });
  }

  if (semanticScore < 60) {
    recs.push({
      category: "Role Alignment",
      priority: "high",
      message: `Mirror the domain terminology and outcome language used in this ${detectedRole.name} job description inside your summary and experience bullets.`
    });
  }

  if (structureScore < 100) {
    recs.push({
      category: "ATS Structure",
      priority: "medium",
      message: "Include clearly labeled sections: Summary, Education, Skills, Projects, and Experience."
    });
  }

  if (!/github\.com|linkedin\.com/i.test(resumeText)) {
    recs.push({
      category: "Portfolio Links",
      priority: "low",
      message: "Add your GitHub and LinkedIn URLs in the header so recruiters can verify your work immediately."
    });
  }

  if (wordCount < 150) {
    recs.push({
      category: "Content Depth",
      priority: "medium",
      message: "Expand your project descriptions and achievements so recruiters see concrete technical depth (aim for 250–650 words)."
    });
  } else if (wordCount > 900) {
    recs.push({
      category: "Conciseness",
      priority: "medium",
      message: "Your resume exceeds the ideal length. Condense older or less relevant bullets to keep it focused on 1–2 pages."
    });
  }

  if (recs.length === 0) {
    recs.push({
      category: "Strong Match",
      priority: "low",
      message: `Great alignment for ${detectedRole.name}! Tailor your top 2 bullet points directly to the hiring team's priorities.`
    });
  }

  return recs;
}

export function analyzeResume(resumeText, jobDescription) {
  if (!resumeText?.trim() || !jobDescription?.trim()) {
    throw new Error("Resume text and job description are required.");
  }

  const resume = normalize(resumeText);
  const job = normalize(jobDescription);

  const jobSkillInfo = findSkillsWithContext(job);
  const resumeSkillInfo = findSkillsWithContext(resume);

  const jobSkills = jobSkillInfo.explicit;
  const resumeAllSkills = new Set(resumeSkillInfo.all);
  const resumeExplicitSkills = new Set(resumeSkillInfo.explicit);

  const matchedSkills = jobSkills.filter((skill) => resumeAllSkills.has(skill));
  const contextualSkills = resumeSkillInfo.contextual.filter(
    (skill) => !resumeExplicitSkills.has(skill)
  );
  const missingSkills = jobSkills.filter((skill) => !resumeAllSkills.has(skill));

  const keywords = getKeywords(jobDescription);
  const resumeTokenSet = new Set(tokenize(resume));
  const resumeStemSet = new Set(stemTokens(tokenize(resume)));

  const matchedKeywords = keywords.filter(
    (keyword) =>
      resumeTokenSet.has(keyword) || resumeStemSet.has(stemWord(keyword))
  );
  const missingKeywords = keywords.filter(
    (keyword) => !matchedKeywords.includes(keyword)
  );

  const keywordScore = keywords.length
    ? (matchedKeywords.length / keywords.length) * 100
    : 0;

  const { semanticScore, semanticMatches } = computeSemanticMatch(
    resumeText,
    jobDescription
  );

  const skillScore = jobSkills.length
    ? (matchedSkills.length / jobSkills.length) * 100
    : semanticScore;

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
        keywordScore * 0.3 +
          semanticScore * 0.25 +
          skillScore * 0.25 +
          structureScore * 0.12 +
          lengthScore * 0.08
      )
    : Math.round(
        keywordScore * 0.4 +
          semanticScore * 0.4 +
          structureScore * 0.12 +
          lengthScore * 0.08
      );

  const detectedRole = detectTargetRole(jobDescription);

  const jobRecommendations = buildJobRecommendations({
    detectedRole,
    resumeText,
    missingSkills,
    contextualSkills,
    structureScore,
    wordCount,
    semanticScore
  });

  const lengthSuggestion =
    wordCount < 150
      ? "Add more relevant details about your projects, education, and achievements."
      : wordCount > 900
        ? "Your resume is quite long. Trim less relevant details and keep bullet points concise."
        : "Good resume length. Focus on measurable achievements and impact.";

  return {
    score: finalScore,
    detectedRole: detectedRole.name,
    wordCount,

    breakdown: {
      keyword: Math.round(keywordScore),
      keywords: Math.round(keywordScore),
      semantic: semanticScore,
      skills: Math.round(skillScore),
      structure: Math.round(structureScore),
      length: lengthScore
    },

    matchedSkills,
    contextualSkills,
    missingSkills,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 12),
    semanticMatches,
    jobRecommendations,

    suggestions: [
      ...jobRecommendations.map((rec) => rec.message),
      lengthSuggestion
    ]
  };
}
