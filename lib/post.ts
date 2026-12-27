// Reads a job post with no model: it finds the skills the post names, those the record backs and common ones it does
// not, and the demands code cannot show, such as years. The page runs it at once, for a visitor with no AI account.
// It knows a fixed list of names, so the visitor's own AI, which reads the whole post, stays the thorough check.

import { SKILLS, type Skill } from './evidence.ts';
import { checkFit, escape, namesSkill, type FitRow } from './fit.ts';

// Common names in software and AI job posts that the record holds nothing for. Moving one to SKILLS needs a claim
// that backs it. Names that contain a backed word, such as React Native, are here so they are not read as that word.
export const NOT_IN_RECORD = [
  'React Native', 'API Gateway', 'Kubernetes', 'Terraform', 'AWS', 'Azure', 'GCP', 'Google Cloud', 'PyTorch',
  'TensorFlow', 'JAX', 'Hugging Face', 'LangChain', 'LangGraph', 'LlamaIndex', 'fine-tuning', 'LoRA', 'RLHF',
  'reinforcement learning', 'deep learning', 'computer vision', 'speech recognition', 'vector database',
  'vector databases', 'embeddings', 'Pinecone', 'pgvector', 'evals', 'LLM evaluation', 'model evaluation', 'MLOps',
  'CI/CD', 'Spark', 'Kafka', 'Airflow', 'Snowflake', 'dbt', 'PostgreSQL', 'MongoDB', 'Redis', 'GraphQL',
  'microservices', 'distributed systems', 'Java', 'Kotlin', 'Swift', 'Golang', 'Rust', 'C++', 'C#', 'Ruby', 'PHP',
  'Scala', 'Vue', 'Angular', 'Svelte', 'Django', 'Flask', 'browser extension', 'browser extensions', 'WebSocket',
  'WebSockets', 'OAuth',
];

const edge = '[\\p{L}\\p{N}+#]';
const pattern = (word: string) => new RegExp(`(?<!${edge})${escape(word)}(?!${edge})`, 'iu');

// Demands a repository cannot show. Each is quoted from the post with the words around it.
const DEMAND = /\d+\s*\+?\s*(?:-\s*\d+\s*)?(?:years?|yrs?)\b|\b(?:bachelor|master|phd|degree)\b|\bat scale\b|\bin production\b/i;
const MAX_DEMAND = 120;

interface Named { at: number; label: string; skill?: Skill }

function namedIn(post: string): Named[] {
  const words = [
    ...NOT_IN_RECORD.map((word) => ({ word, skill: undefined })),
    ...(Object.keys(SKILLS) as Skill[]).flatMap((skill) =>
      [...new Set([skill, ...SKILLS[skill]])].map((word) => ({ word, skill }))),
  ].sort((a, b) => b.word.length - a.word.length);
  let text = post;
  const found: Named[] = [];
  for (const { word, skill } of words) {
    // The longest names go first and leave the text, so React Native is not read again as React.
    for (let match = pattern(word).exec(text); match; match = pattern(word).exec(text)) {
      if (!skill || namesSkill(match[0], word)) {
        found.push({ at: match.index, label: match[0], skill });
      }
      text = text.slice(0, match.index) + ' '.repeat(match[0].length) + text.slice(match.index + match[0].length);
    }
  }
  return found.sort((a, b) => a.at - b.at);
}

export function readPost(post: string): FitRow[] {
  // One row for each skill, under every name the post gives it, such as "Mobile, Flutter".
  const groups = new Map<string, { labels: string[]; skill?: Skill }>();
  for (const { label, skill } of namedIn(post)) {
    const key = skill ?? label.toLowerCase();
    const group = groups.get(key) ?? { labels: [], skill };
    if (!group.labels.some((known) => known.toLowerCase() === label.toLowerCase())) {
      group.labels.push(label);
    }
    groups.set(key, group);
  }
  const demands = new Set(post.split(/\n|[.;](?=\s|$)/).map((part) => part.replace(/^[\s\-*•–]+/, '').trim())
    .filter((part) => part.length <= MAX_DEMAND && DEMAND.test(part)));
  return [
    ...[...groups.values()].map(({ labels, skill }): FitRow => (skill
      ? checkFit([labels.join(', ')])[0]
      : { requirement: labels[0], verdict: 'no evidence', skills: [], evidence: [] })),
    ...checkFit([...demands]),
  ];
}

// The post the page opens with, so a visitor sees a result before typing. It asks for things the record lacks.
export const SAMPLE_POST = `AI Engineer

- Strong Python, and TypeScript for product work
- You have built LLM applications with RAG and tool calling
- FastAPI or similar, Docker, SQL
- Model evaluation and vector databases
- Kubernetes on AWS
- 3+ years of machine learning in production`;
