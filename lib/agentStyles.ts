// Agent style quiz: mirrors the buyer quiz so both sides speak the same language.

export type AgentQuestion = {
  key: "communication" | "pace" | "style" | "bestWith";
  title: string;
  hint: string;
  multi?: boolean;
  max?: number;
  options: { value: string; label: string }[];
};

export type StyleAnswers = { communication?: string; pace?: string; style?: string; bestWith?: string[] };

export const AGENT_QUESTIONS: AgentQuestion[] = [
  {
    key: "communication",
    title: "How do you like to keep in touch with clients?",
    hint: "the same question buyers answer",
    options: [
      { value: "text", label: "Mostly text, short and quick" },
      { value: "mix", label: "Text for quick stuff, calls when it matters" },
      { value: "calls", label: "I like to talk things through on the phone" },
      { value: "flex", label: "Whatever the client prefers" },
    ],
  },
  {
    key: "pace",
    title: "What pace do you do your best work at?",
    hint: "be honest, every pace has buyers who want it",
    options: [
      { value: "fast", label: "Fast, I move the moment the right house shows up" },
      { value: "thorough", label: "Thorough, we look until it feels right" },
      { value: "patient", label: "Patient, happy to work with early-stage buyers" },
      { value: "deadline", label: "Great under a deadline" },
    ],
  },
  {
    key: "style",
    title: "What do clients count on you for most?",
    hint: "this sets your style",
    options: [
      { value: "data", label: "Data: comps, trends and the numbers" },
      { value: "honesty", label: "Honesty: I tell them when a house is a bad deal" },
      { value: "patience", label: "Patience: I never rush anyone" },
      { value: "hustle", label: "Hustle: I answer fast and move faster" },
    ],
  },
  {
    key: "bestWith",
    title: "Who do you work best with?",
    hint: "pick up to three",
    multi: true,
    max: 3,
    options: [
      { value: "first_time", label: "First-time buyers" },
      { value: "move_up", label: "Move-up and repeat buyers" },
      { value: "sellers", label: "Sellers" },
      { value: "investors", label: "Investors" },
      { value: "relocation", label: "People relocating" },
      { value: "luxury", label: "Luxury" },
      { value: "downsizers", label: "Downsizers" },
      { value: "va", label: "VA buyers" },
    ],
  },
];

export const ARCHETYPES: Record<string, { name: string; line: string }> = {
  data: { name: "The Numbers Pro", line: "Leads with comps, trends and the math." },
  honesty: { name: "The Straight Shooter", line: "Tells you when a house is a bad deal." },
  patience: { name: "The Steady Guide", line: "Never rushes. Explains every step." },
  hustle: { name: "The Fast Mover", line: "Answers fast and moves faster." },
};

const TRAIT_TEXT: Record<"communication" | "pace", Record<string, string>> = {
  communication: { text: "Texts first", mix: "Texts, calls when it matters", calls: "Talks it through", flex: "Your channel, your call" },
  pace: { fast: "Moves fast", thorough: "Thorough", patient: "Patient with early buyers", deadline: "Great on a deadline" },
};

export function archetypeFor(answers: StyleAnswers) {
  return answers.style && ARCHETYPES[answers.style] ? answers.style : "honesty";
}

export function traitsFor(answers: StyleAnswers = {}) {
  const t: string[] = [];
  const c = TRAIT_TEXT.communication[answers.communication || ""];
  const p = TRAIT_TEXT.pace[answers.pace || ""];
  if (c) t.push(c);
  if (p) t.push(p);
  const best = AGENT_QUESTIONS[3].options;
  for (const v of answers.bestWith || []) {
    const o = best.find((x) => x.value === v);
    if (o) t.push(o.label);
  }
  return t;
}

// Only keep answers we know, so nothing odd ends up on a public card.
export function cleanAnswers(input: unknown): StyleAnswers {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: StyleAnswers = {};
  for (const q of AGENT_QUESTIONS) {
    const allowed = q.options.map((o) => o.value);
    if (q.multi) {
      const arr: unknown[] = Array.isArray(raw[q.key]) ? (raw[q.key] as unknown[]) : [];
      out.bestWith = [...new Set(arr.filter((v): v is string => typeof v === "string" && allowed.includes(v)))].slice(0, q.max || 3);
    } else {
      const v = raw[q.key];
      if (typeof v === "string" && allowed.includes(v)) (out as Record<string, string>)[q.key] = v;
    }
  }
  return out;
}

export const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia",
  "Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts",
  "Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey",
  "New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island",
  "South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia",
  "Wisconsin","Wyoming","District of Columbia",
];
