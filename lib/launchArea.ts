// Where Meet My Agent matches buyers today. Everyone else joins the buyer waitlist.
// To open a new market later, add it here.
export const LAUNCH_AREAS = [
  {
    label: "Austin",
    state: "Texas",
    cities: [
      "Austin", "Round Rock", "Cedar Park", "Pflugerville", "Georgetown", "Leander",
      "Kyle", "Buda", "Bee Cave", "Lakeway", "Dripping Springs", "Bastrop", "Manor",
      "Hutto", "Liberty Hill", "Lago Vista", "West Lake Hills", "San Marcos", "Elgin",
    ],
  },
];

const norm = (s?: string | null) => (s || "").toString().trim().toLowerCase();

// city is optional: a state-only answer in a launch state counts as in.
export function isInLaunchArea(state?: string | null, city?: string | null) {
  return LAUNCH_AREAS.some(
    (a) => norm(a.state) === norm(state) && (!city || a.cities.some((c) => norm(c) === norm(city)))
  );
}

export const LAUNCH_LABEL = LAUNCH_AREAS.map((a) => a.label).join(", ");
