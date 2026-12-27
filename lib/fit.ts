// The two questions the desk answers, with no model involved: what the record shows on a subject, and which of a
// job's requirements it backs. Matching is by whole words against a fixed list, so a requirement the record cannot
// back comes out as a gap, and the visitor's model has nothing to round up.

import { EVIDENCE, PROJECTS, SKILLS, type Evidence, type Skill } from './evidence.ts';

export interface EvidenceCard {
  claim: string;
  project: string;
  role: string;
  url: string;
}

export interface FitRow {
  requirement: string;
  // `partial` when the record backs a skill the requirement names and the requirement asks for more: another skill,
  // a narrower one, or something code cannot show, such as years of experience.
  verdict: 'shown' | 'partial' | 'no evidence';
  skills: Skill[];
  evidence: EvidenceCard[];
}

export const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Letters, digits, + and # belong to a word, so "ml" stays out of "html" and "rest" out of "forest".
const hasWord = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}+#])${escape(word)}(?![\\p{L}\\p{N}+#])`, 'iu').test(text);

// These are everyday words or units in lower case, so they count in capitals only.
const CAPITALS_ONLY: Record<string, RegExp> = { rest: /\bREST(ful)?\b/, rag: /\bRAG\b/, ml: /\bML\b/ };

export const namesSkill = (text: string, word: string) => CAPITALS_ONLY[word]?.test(text) ?? hasWord(text, word);

export function skillsIn(text: string): Skill[] {
  return (Object.keys(SKILLS) as Skill[]).filter((skill) =>
    hasWord(text, skill) || SKILLS[skill].some((word) => namesSkill(text, word)));
}

export function card(evidence: Evidence): EvidenceCard {
  const project = PROJECTS.find(({ id }) => id === evidence.project)!;
  return { claim: evidence.claim, project: project.title, role: project.role, url: evidence.url };
}

// What a requirement may ask that a repository cannot show: years, seniority, degrees and work at scale.
const BEYOND_CODE = new RegExp([
  '\\d+\\s*\\+?\\s*(years?|yrs?)', 'years? of', 'senior', 'lead', 'led', 'expert', 'degree', 'bachelor', 'master',
  'phd', 'production', 'at scale', 'large[- ]scale', 'millions?',
].map((part) => `\\b${part}\\b`).join('|'), 'i');

// Words a requirement wraps around a skill without asking for anything more.
const FILLER = new Set(('a an and or the of in on with for to using use your our you is are have has as plus we '
  + 'experience experienced knowledge understanding familiarity familiar proficiency proficient skills skill strong '
  + 'good solid hands-on practical working ability able build building built develop developing development developer '
  + 'write writing design designing create creating engineering engineer programming software application applications '
  + 'app apps service services system systems tool tools framework frameworks model models such like e.g etc').split(' '));

// What is left of a requirement once the skills the record backs and the filler are taken out. "React Native" leaves
// "native" and "Python and Kubernetes" leaves "kubernetes", so neither counts as fully shown.
function unbacked(requirement: string, skills: Skill[]): string[] {
  const words = skills.flatMap((skill) => [skill, ...SKILLS[skill]]).sort((a, b) => b.length - a.length);
  const rest = words.reduce((text, word) => (namesSkill(requirement, word)
    ? text.replace(new RegExp(`(?<![\\p{L}\\p{N}+#])${escape(word)}(?:ful)?(?![\\p{L}\\p{N}+#])`, 'giu'), ' ')
    : text), requirement);
  return rest.toLowerCase().split(/[^\p{L}\p{N}+#.-]+/u).map((word) => word.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((word) => word && !FILLER.has(word));
}

function verdictOf(requirement: string, skills: Skill[]): FitRow['verdict'] {
  if (skills.length === 0) {
    return 'no evidence';
  }
  return unbacked(requirement, skills).length === 0 && !BEYOND_CODE.test(requirement) ? 'shown' : 'partial';
}

const CARDS_PER_ROW = 3;

export function checkFit(requirements: string[]): FitRow[] {
  return requirements.map((requirement) => {
    const skills = skillsIn(requirement);
    // The entries that back the most of the named skills come first.
    const evidence = EVIDENCE
      .map((entry) => ({ entry, hits: entry.skills.filter((skill) => skills.includes(skill)).length }))
      .filter(({ hits }) => hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, CARDS_PER_ROW)
      .map(({ entry }) => card(entry));
    return { requirement, verdict: verdictOf(requirement, skills), skills, evidence };
  });
}

// One link for each row, so a long result reads at a glance: the claim that names what the row asks for, such as
// FastAPI, or else the first.
export function brief(rows: FitRow[]): FitRow[] {
  return rows.map((row) => {
    const names = row.requirement.split(', ');
    const pick = row.evidence.find(({ claim }) => names.some((name) => hasWord(claim, name))) ?? row.evidence[0];
    return { ...row, evidence: pick ? [pick] : [] };
  });
}

export function findWork(query?: string) {
  const words = (query ?? '').toLowerCase().split(/[^\p{L}\p{N}+#.-]+/u).filter((word) => word.length > 2);
  const skills = query ? skillsIn(query) : [];
  const matches = (id: string, text: string, own: Evidence[]) => !query?.trim() || id === query.trim()
    || own.some((entry) => entry.skills.some((skill) => skills.includes(skill)))
    || words.some((word) => hasWord(text, word));
  return PROJECTS.flatMap((project) => {
    const own = EVIDENCE.filter((entry) => entry.project === project.id);
    const text = [project.title, project.summary, ...own.map(({ claim }) => claim)].join(' ');
    return matches(project.id, text, own)
      ? [{ ...project, evidence: own.map(({ claim, url }) => ({ claim, url })) }]
      : [];
  });
}
