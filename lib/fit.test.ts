import assert from 'node:assert/strict';
import test from 'node:test';
import { EVIDENCE, PROJECTS, SKILLS } from './evidence.ts';
import { brief, checkFit, findWork, skillsIn } from './fit.ts';

const verdict = (requirement: string) => checkFit([requirement])[0].verdict;

test('every claim belongs to a project and links to GitHub, and every project has a claim', () => {
  for (const entry of EVIDENCE) {
    assert.ok(PROJECTS.some(({ id }) => id === entry.project), entry.id);
    assert.match(entry.url, /^https:\/\/github\.com\/tolossamuel\//, entry.id);
  }
  for (const { id } of PROJECTS) {
    assert.ok(EVIDENCE.some((entry) => entry.project === id), id);
  }
});

test('every skill the matcher knows is backed by a claim', () => {
  for (const skill of Object.keys(SKILLS)) {
    assert.ok(EVIDENCE.some((entry) => (entry.skills as string[]).includes(skill)), skill);
  }
});

test('a skill the record lacks is a gap with no evidence attached', () => {
  for (const requirement of ['Kubernetes', 'PyTorch', 'Rust', 'Java', 'fine-tuning']) {
    assert.deepEqual(checkFit([requirement])[0], { requirement, verdict: 'no evidence', skills: [], evidence: [] });
  }
});

test('a backed skill is shown with its links', () => {
  const [row] = checkFit(['Python and FastAPI']);
  assert.equal(row.verdict, 'shown');
  assert.ok(row.evidence.length > 0 && row.evidence.every(({ url }) => url.startsWith('https://')));
});

test('years, seniority and scale are never rounded up to shown', () => {
  for (const requirement of [
    '5+ years of Python', '3 yrs React', 'Senior backend engineer', 'LLM apps in production', 'ML at scale',
  ]) {
    assert.equal(verdict(requirement), 'partial', requirement);
  }
});

test('a list that names one missing skill is partial', () => {
  assert.equal(verdict('Python, Kubernetes and Terraform'), 'partial');
  assert.equal(verdict('Docker/Kubernetes'), 'partial');
});

test('a narrower skill than the record shows is partial', () => {
  for (const requirement of ['React Native', 'AWS API Gateway', 'Native iOS with Swift', 'Python and PyTorch']) {
    assert.equal(verdict(requirement), 'partial', requirement);
  }
});

test('filler around a backed skill changes nothing', () => {
  for (const requirement of [
    'Strong Python programming skills', 'Experience building RESTful APIs', 'Hands-on experience with LLM applications',
    'Familiarity with RAG systems', 'Docker', 'Unit testing', 'Next.js',
  ]) {
    assert.equal(verdict(requirement), 'shown', requirement);
  }
});

test('short words match as words, not inside others', () => {
  assert.deepEqual(skillsIn('HTML forms'), []);
  assert.deepEqual(skillsIn('the rest of the team'), []);
  assert.deepEqual(skillsIn('curiosity, storage and JavaScript'), []);
  assert.deepEqual(skillsIn('REST'), ['api development']);
  assert.deepEqual(skillsIn('RAG'), ['retrieval and grounding']);
});

test('a search finds work by skill, lists all with no query, and is empty for an unknown subject', () => {
  assert.equal(findWork().length, PROJECTS.length);
  assert.equal(findWork('LLM')[0].id, 'hr-assistant');
  assert.ok(findWork('flutter').some(({ id }) => id === 'shop'));
  assert.deepEqual(findWork('kubernetes'), []);
});

test('the brief result keeps every verdict, with the claim that names the skill', () => {
  const rows = checkFit(['Python', 'FastAPI', 'machine learning', 'Kubernetes']);
  const short = brief(rows);
  assert.deepEqual(short.map(({ verdict: found }) => found), rows.map(({ verdict: found }) => found));
  assert.deepEqual(short.map(({ evidence }) => evidence.length), [1, 1, 1, 0]);
  assert.match(short[1].evidence[0].claim, /FastAPI/);
  assert.match(short[2].evidence[0].url, /Tourist_recommend_system/);
});
