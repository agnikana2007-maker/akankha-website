import { completeJson } from "@/lib/ai/llm";
import { Requirements, RequirementsSchema } from "@/lib/ai/types";

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function normalise(next: Partial<Requirements>, prev: Requirements): Requirements {
  const merged = { ...prev } as Requirements;
  const keys = Array.from(new Set([...Object.keys(prev), ...Object.keys(next)])) as (keyof Requirements)[];
  keys.forEach((k) => {
    const v = next[k];
    const empty = v === undefined || v === null || (Array.isArray(v) && v.length === 0);
    (merged as Record<string, unknown>)[k] = empty ? prev[k] : v;
  });
  if (merged.startDate && merged.durationDays && !merged.endDate) {
    merged.endDate = addDays(merged.startDate, merged.durationDays - 1);
  }
  if (merged.startDate && merged.endDate && !merged.durationDays) {
    const ms = Date.parse(merged.endDate) - Date.parse(merged.startDate);
    merged.durationDays = Math.max(1, Math.round(ms / 86_400_000) + 1);
  }
  return merged;
}

export async function extractRequirements(message: string, current: Requirements): Promise<Requirements> {
  const today = new Date().toISOString().slice(0, 10);
  const system = [
    "You extract trip requirements for a cultural trip to India.",
    "Return one JSON object with keys: destinations (string[]), startDate (YYYY-MM-DD or null), endDate (YYYY-MM-DD or null), durationDays (integer or null), travellers (integer or null), budgetAmount (number or null), budgetCurrency (ISO 4217 code or null), hotelCategory (string or null), transport (string or null), interests (string[]).",
    "Start from the current requirements and apply only changes the user states. Never invent values: use null or [] when unknown.",
    `Today is ${today}. If the user gives a month without a year, use the next future occurrence.`,
  ].join(" ");
  const next = await completeJson(system, JSON.stringify({ current, message }), RequirementsSchema);
  return normalise(next, current);
}

export function missingFields(r: Requirements): string[] {
  const m: string[] = [];
  if (!r.startDate) m.push("startDate");
  if (!r.endDate && !r.durationDays) m.push("duration");
  if (!r.travellers) m.push("travellers");
  if (!r.budgetAmount || !r.budgetCurrency) m.push("budget");
  return m;
}

const QUESTIONS: Record<string, string> = {
  startDate: "When would you like to arrive in India?",
  duration: "How many days will you travel?",
  travellers: "How many people are travelling?",
  budget: "What is your total budget, and in which currency?",
};

export function questionsFor(missing: string[]): string[] {
  return missing.map((k) => QUESTIONS[k]).filter(Boolean);
}

export function checkConsistency(r: Requirements): string[] {
  const w: string[] = [];
  const today = new Date().toISOString().slice(0, 10);
  if (r.startDate && r.startDate < today) w.push("The start date is in the past.");
  if (r.startDate && r.endDate && r.endDate < r.startDate) w.push("The end date is before the start date.");
  return w;
}
