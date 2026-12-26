import { analyzeResume } from "./atsEngine.js";

const WEAK_REPLACEMENTS = [
  [/\bworked on\s+building\s+/gi, "Built "],
  [/\bworked on\s+developing\s+/gi, "Developed "],
  [/\bworked on\s+creating\s+/gi, "Created "],
  [/\bworked on\s+designing\s+/gi, "Designed "],
  [/\bworked on\s+implementing\s+/gi, "Implemented "],
  [/\bworked on\s+improving\s+/gi, "Improved "],
  [/\bresponsible for\s+managing\s+/gi, "Managed "],
  [/\bresponsible for\s+building\s+/gi, "Built "],
  [/\bresponsible for\s+developing\s+/gi, "Developed "],
  [/\bresponsible for\s+/gi, "Led "],
  [/\bworked on\s+/gi, "Engineered "],
  [/\bhelped with\s+improving\s+/gi, "Contributed to improving "],
  [/\bhelped with\s+/gi, "Collaborated to deliver "],
  [/\bassisted with\s+/gi, "Supported and executed "],
  [/\bmade\s+/gi, "Built "],
  [/\bdid\s+/gi, "Executed "],
  [/\bhandled\s+/gi, "Managed "],
  [/\binvolved in\s+/gi, "Contributed directly to "],
  [/\bgot\s+/gi, "Achieved "],
  [/\bused\s+/gi, "Leveraged "],
  [/\bgood at\s+/gi, "Proficient in "],
  [/\bknow\s+/gi, "Experienced with "]
];

const ACTION_VERBS = {
  impact: ["Engineered", "Architected", "Delivered", "Accelerated", "Optimized", "Spearheaded"],
  concise: ["Built", "Led", "Shipped", "Scaled", "Reduced", "Improved"],
  executive: ["Directed", "Drove", "Transformed", "Championed", "Orchestrated", "Established"],
  technical: ["Implemented", "Designed", "Integrated", "Automated", "Refactored", "Deployed"]
};

const ALL_STRONG_VERBS = new Set(
  [
    ...Object.values(ACTION_VERBS).flat(),
    "Built", "Developed", "Created", "Designed", "Implemented", "Improved",
    "Managed", "Executed", "Collaborated", "Supported", "Contributed",
    "Achieved", "Leveraged", "Proficient", "Experienced", "Launched",
    "Maintained", "Streamlined", "Increased", "Decreased", "Migrated"
  ].map((verb) => verb.toLowerCase())
);

function swapLeadingVerb(sentence, nextVerb) {
  const words = sentence.split(/\s+/);
  if (words.length > 1 && ALL_STRONG_VERBS.has(words[0].toLowerCase().replace(/[^a-z]/g, ""))) {
    return `${nextVerb} ${words.slice(1).join(" ")}`;
  }
  return `${nextVerb} ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`;
}

function capitalize(str) {
  const s = String(str || "").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

function cleanSentence(line) {
  let out = String(line || "")
    .replace(/^[-•*\d.)\s]+/, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!out) return "";

  for (const [pattern, replacement] of WEAK_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }

  out = capitalize(out);
  if (!/[.!?]$/.test(out)) {
    out += ".";
  }
  return out;
}

function hasMetric(text) {
  return /\b\d+%|\$\d+|\b\d+\+?\s*(?:x|ms|s|users|requests|clients|projects|hours|days|teams?)\b/i.test(
    text
  );
}

async function tryExternalLLM({ text, jobDescription, mode, tone }) {
  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  const prompt = [
    `You are an expert ATS resume writer. Rewrite the following ${mode} text in a ${tone} tone.`,
    jobDescription ? `Target job description: ${jobDescription.slice(0, 1200)}` : "",
    `Original text:\n${text}`,
    "Return ONLY valid JSON with keys: rewrittenText (string), alternatives (array of 2 strings), improvements (array of short strings)."
  ]
    .filter(Boolean)
    .join("\n\n");

  if (geminiKey) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    if (response.ok) {
      const data = await response.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (raw) {
        return { ...JSON.parse(raw), engine: "gemini" };
      }
    }
  }

  if (openaiKey) {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an expert ATS resume writer returning strict JSON with rewrittenText, alternatives (2 strings), and improvements (array of strings)."
          },
          { role: "user", content: prompt }
        ]
      })
    });

    if (response.ok) {
      const data = await response.json();
      const raw = data?.choices?.[0]?.message?.content;
      if (raw) {
        return { ...JSON.parse(raw), engine: `openai (${model})` };
      }
    }
  }

  return null;
}

export async function rewriteResumeText({
  text,
  jobDescription = "",
  mode = "bullet",
  tone = "impact"
}) {
  if (!text?.trim()) {
    throw new Error("Please provide resume text to rewrite.");
  }

  // Try external LLM if API key is configured; fall back cleanly to local NLP rewriter.
  try {
    const llmResult = await tryExternalLLM({ text, jobDescription, mode, tone });
    if (llmResult?.rewrittenText) {
      return {
        rewrittenText: llmResult.rewrittenText,
        alternatives: Array.isArray(llmResult.alternatives)
          ? llmResult.alternatives
          : [],
        improvements: Array.isArray(llmResult.improvements)
          ? llmResult.improvements
          : [],
        keywordsAdded: [],
        mode,
        tone,
        engine: llmResult.engine
      };
    }
  } catch (err) {
    console.warn("External AI rewrite unavailable, using built-in NLP rewriter:", err.message);
  }

  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const verbs = ACTION_VERBS[tone] || ACTION_VERBS.impact;
  const improvements = [];
  let keywordsAdded = [];
  let detectedRole = "Software Role";

  if (jobDescription?.trim()) {
    const analysis = analyzeResume(text, jobDescription);
    detectedRole = analysis.detectedRole;
    keywordsAdded = analysis.missingSkills.slice(0, 3);
  }

  const rewrittenLines = lines.map((line, index) => {
    const original = line.replace(/^[-•*\d.)\s]+/, "").trim();
    let updated = cleanSentence(original);

    const startsWeak = WEAK_REPLACEMENTS.some(([pattern]) => pattern.test(original));
    if (startsWeak && !improvements.includes("Replaced passive phrasing with stronger action verbs.")) {
      improvements.push("Replaced passive phrasing with stronger action verbs.");
    }

    const firstWord = (updated.split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    const hasStrongStart = ALL_STRONG_VERBS.has(firstWord);

    if (mode !== "summary" && !hasStrongStart) {
      const verb = verbs[index % verbs.length];
      updated = `${verb} ${updated.charAt(0).toLowerCase()}${updated.slice(1)}`;
    }

    return mode === "summary" ? updated : `• ${updated}`;
  });

  let rewrittenText = rewrittenLines.join("\n");

  if (mode === "summary") {
    const base = rewrittenLines.join(" ");
    const keywordPhrase = keywordsAdded.length
      ? ` Brings hands-on alignment in ${keywordsAdded.join(", ")}.`
      : "";
    rewrittenText =
      `Results-driven ${detectedRole} focused on delivering scalable, high-impact solutions. ${base}${keywordPhrase}`.trim();
    improvements.push(`Framed summary specifically around ${detectedRole} positioning.`);
  } else if (keywordsAdded.length > 0) {
    const body = rewrittenText.replace(/\.$/, "");
    rewrittenText = `${body} utilizing ${keywordsAdded.join(", ")}.`;
    improvements.push(`Integrated target role keywords: ${keywordsAdded.join(", ")}.`);
  }

  if (!hasMetric(text)) {
    improvements.push(
      "Consider adding a measurable metric (e.g., % faster, users served, revenue saved) to boost recruiter impact."
    );
  }

  const altVerb1 = verbs[1] || "Delivered";
  const altVerb2 = verbs[2] || "Optimized";
  const corePhrase = cleanSentence(lines[0] || text).replace(/\.$/, "");

  const alternatives = [
    mode === "summary"
      ? `Detail-oriented ${detectedRole} with a track record of shipping production software. ${corePhrase}${keywordsAdded.length ? ` Skilled in ${keywordsAdded.join(", ")}.` : "."}`
      : `• ${swapLeadingVerb(corePhrase, altVerb1)}, improving reliability and delivery speed by [X%].`,
    mode === "summary"
      ? `${detectedRole} combining strong problem-solving with modern engineering practices. ${corePhrase}.`
      : `• ${swapLeadingVerb(corePhrase, altVerb2)} to support scalable production workflows.`
  ];

  if (improvements.length === 0) {
    improvements.push("Polished clarity, structure, and ATS-friendly phrasing.");
  }

  return {
    rewrittenText,
    alternatives,
    improvements,
    keywordsAdded,
    mode,
    tone,
    engine: "built-in-nlp"
  };
}
