// The record behind every answer: each entry is one claim about Samuel's work and the public file or commit that
// shows it. Links are pinned to a commit, so the line a recruiter opens is the line the claim was written from.
// To add work, add an entry here. The page, the tools and the tests all read this file.

export const PROFILE = {
  name: 'Samuel Tolossa',
  github: 'https://github.com/tolossamuel',
};

export interface Project {
  id: string;
  title: string;
  year: string;
  // Who wrote it, since a commit in a team's repository and a solo build are different evidence.
  role: string;
  summary: string;
  // What the project does not show, told to the model with the rest.
  limits: string;
  repo: string;
}

export interface Evidence {
  id: string;
  project: string;
  claim: string;
  skills: Skill[];
  url: string;
}

// Each skill and the words a job post may use for it. A skill with no evidence has no place here: a requirement that
// matches nothing is reported as a gap.
export const SKILLS = {
  python: ['python'],
  'llm applications': [
    'llm', 'llms', 'large language model', 'large language models', 'generative ai', 'genai', 'gemini',
    'prompt engineering', 'prompting', 'chatbot', 'chatbots',
  ],
  'retrieval and grounding': ['rag', 'retrieval', 'retrieval augmented generation', 'grounding', 'grounded'],
  'knowledge graphs': ['knowledge graph', 'knowledge graphs', 'graph database', 'neo4j', 'cypher'],
  'mcp and tool calling': ['mcp', 'model context protocol', 'tool calling', 'function calling', 'tool use'],
  'machine learning': [
    'machine learning', 'ml', 'scikit-learn', 'sklearn', 'classification', 'nlp', 'natural language processing',
    'recommender', 'recommendation', 'recommendation systems',
  ],
  'api development': ['api', 'apis', 'rest', 'fastapi', 'backend', 'back end', 'back-end'],
  sql: ['sql', 'mysql', 'relational databases'],
  docker: ['docker', 'containers', 'containerization', 'containerized'],
  'data analysis': ['data analysis', 'pandas', 'data visualization', 'eda', 'analytics'],
  typescript: ['typescript'],
  react: ['react', 'next.js', 'nextjs', 'frontend', 'front end', 'front-end'],
  'mobile development': ['flutter', 'dart', 'mobile', 'android', 'ios'],
  testing: ['testing', 'unit test', 'unit tests', 'unit testing', 'tests'],
  firebase: ['firebase', 'firestore'],
  'open source collaboration': ['open source', 'open-source'],
  'symbolic ai': ['metta', 'opencog', 'hyperon', 'symbolic ai', 'neuro-symbolic', 'agi'],
  algorithms: ['algorithms', 'data structures', 'optimization', 'genetic algorithm', 'genetic algorithms'],
} as const satisfies Record<string, readonly string[]>;

export type Skill = keyof typeof SKILLS;

const INTERN = 'https://github.com/tolossamuel/Icog-Intern';
const INTERN_AT = `${INTERN}/blob/46009167f8dbb7cf17ec6eeaa38ff0f2123dee0b`;
const TOURIST = 'https://github.com/tolossamuel/Tourist_recommend_system';
const TOURIST_AT = `${TOURIST}/blob/1ecad3b4aa39eeee5becd0a73d1cc4634120d4eb`;
const SHOP = 'https://github.com/tolossamuel/E-Commerce-App';
const SHOP_AT = `${SHOP}/tree/746bd60fe84bc2c80070e94a06c4f16dd1e50c98`;
const ECAN = 'https://github.com/tolossamuel/metta-attention';
const SAFETY = 'https://github.com/tolossamuel/Women_safty_app';
const SAFETY_AT = `${SAFETY}/blob/358d42755e7f0142a0adcc6cb34234855c8562d4`;
const OLIST = 'https://github.com/tolossamuel/Olist-E-commerce-Data-Analysis';
const OLIST_AT = `${OLIST}/blob/52e570b3aedcca9bb014da7ae41d40a699fa5892`;
const DESK = 'https://github.com/tolossamuel/evidence-desk';

export const PROJECTS: Project[] = [
  {
    id: 'hr-assistant',
    title: 'HR assistant on a knowledge graph',
    year: '2025',
    role: 'Sole committer, internship work at iCog Labs',
    summary: 'A Telegram and web bot that answers interns\' HR questions. Gemini picks the topics in a question, a '
      + 'MeTTa knowledge graph returns the facts, and Gemini writes the answer from them.',
    limits: 'No tests and no measured answer quality in the repository.',
    repo: `${INTERN}/tree/46009167f8dbb7cf17ec6eeaa38ff0f2123dee0b/FAQ/fastAPI`,
  },
  {
    id: 'evidence-desk',
    title: 'Evidence Desk, this site',
    year: '2026',
    role: 'Personal project',
    summary: 'A portfolio that answers from a record of linked evidence through its own MCP server, with AI Connect '
      + 'running the chat on the visitor\'s own AI account.',
    limits: 'New, with no production traffic.',
    repo: DESK,
  },
  {
    id: 'ecan',
    title: 'Economic Attention Networks in MeTTa',
    year: '2025',
    role: 'One of about ten contributors, 14 commits',
    summary: 'iCog Labs\' port of OpenCog\'s attention allocation to MeTTa. Samuel worked on merging importance bins '
      + 'and on the minimum and maximum short term importance.',
    limits: 'A team project. Only the linked commits are Samuel\'s.',
    repo: ECAN,
  },
  {
    id: 'destinations',
    title: 'Ethiopian destination recommender',
    year: '2024',
    role: 'Sole committer',
    summary: 'Describe a trip in a sentence and get ranked places in Ethiopia, from a text classifier served by an '
      + 'API.',
    limits: 'A small dataset of about 470 rows, with no reported accuracy.',
    repo: TOURIST,
  },
  {
    id: 'shop',
    title: 'Flutter shop',
    year: '2025',
    role: 'Sole committer',
    summary: 'A mobile shop with sign in, catalog and cart, split into data, domain and presentation layers.',
    limits: 'A portfolio project. The repository shows no store release.',
    repo: SHOP,
  },
  {
    id: 'safety',
    title: 'Women\'s safety app',
    year: '2024',
    role: 'Sole committer',
    summary: 'A Flutter app with Firebase accounts, chat between a user and a guardian, and location lookup.',
    limits: 'The repository shows no store release.',
    repo: SAFETY,
  },
  {
    id: 'olist',
    title: 'Olist sales analysis',
    year: '2024',
    role: 'Sole committer',
    summary: 'A notebook on revenue, profit and product categories in a Brazilian marketplace\'s public dataset.',
    limits: 'An exploratory notebook, not a production pipeline.',
    repo: OLIST,
  },
];

export const EVIDENCE: Evidence[] = [
  {
    id: 'hr-grounding',
    project: 'hr-assistant',
    claim: 'Gemini maps a question to graph topics, the graph is queried for those topics, and the answer prompt '
      + 'carries the facts found.',
    skills: ['llm applications', 'retrieval and grounding', 'knowledge graphs', 'python'],
    url: `${INTERN_AT}/FAQ/fastAPI/knowledge.py`,
  },
  {
    id: 'hr-api',
    project: 'hr-assistant',
    claim: 'A FastAPI service answers both a web endpoint and a Telegram webhook, with an admin flow that adds facts.',
    skills: ['api development', 'python', 'llm applications'],
    url: `${INTERN_AT}/FAQ/fastAPI/FastAPI.py`,
  },
  {
    id: 'hr-sql',
    project: 'hr-assistant',
    claim: 'Helper functions read and update a MySQL table with parameterised queries.',
    skills: ['sql', 'python'],
    url: `${INTERN_AT}/FAQ/fastAPI/main.py`,
  },
  {
    id: 'hr-docker',
    project: 'hr-assistant',
    claim: 'The service is packaged with a Dockerfile.',
    skills: ['docker'],
    url: `${INTERN_AT}/FAQ/fastAPI/Dockerfile`,
  },
  {
    id: 'neo4j-cities',
    project: 'hr-assistant',
    claim: 'A separate exercise in the same internship repository recommends cities with a Cypher query over Neo4j, '
      + 'from the visits of similar users.',
    skills: ['knowledge graphs', 'api development', 'python'],
    url: `${INTERN_AT}/neo4j/main.py`,
  },
  {
    id: 'genetic-tsp',
    project: 'hr-assistant',
    claim: 'A separate exercise in the same internship repository solves a ten city travelling salesman problem with '
      + 'a genetic algorithm.',
    skills: ['algorithms', 'python'],
    url: `${INTERN_AT}/geneticProgramming/travelingSellesManProblem.py`,
  },
  {
    id: 'desk-mcp',
    project: 'evidence-desk',
    claim: 'The site serves its evidence through a stateless MCP server with typed, read only tools.',
    skills: ['mcp and tool calling', 'retrieval and grounding', 'llm applications', 'typescript', 'api development'],
    url: `${DESK}/blob/main/app/api/mcp/route.ts`,
  },
  {
    id: 'desk-tests',
    project: 'evidence-desk',
    claim: 'Tests check that every claim has a link, that a skill with no evidence is reported as a gap, and that the '
      + 'MCP route answers as the chat calls it.',
    skills: ['testing', 'typescript'],
    url: `${DESK}/blob/main/lib/fit.test.ts`,
  },
  {
    id: 'desk-ui',
    project: 'evidence-desk',
    claim: 'The page is a Next.js App Router app that checks a job post in the browser and adds AI Connect\'s React chat.',
    skills: ['react', 'typescript'],
    url: `${DESK}/blob/main/app/Desk.tsx`,
  },
  {
    id: 'ecan-merge',
    project: 'ecan',
    claim: 'Wrote the function that merges a recent importance bin into the past one, with its test.',
    skills: ['symbolic ai', 'open source collaboration', 'algorithms', 'testing'],
    url: `${ECAN}/commit/9642555ae6af0cf2f9339d188fd37d0d0765d09b`,
  },
  {
    id: 'ecan-superpose',
    project: 'ecan',
    claim: 'Replaced a recursive search for the maximum short term importance with MeTTa\'s superpose.',
    skills: ['symbolic ai', 'open source collaboration'],
    url: `${ECAN}/commit/e4f99ece575156198ee212f1952ff9aee9ad5ddd`,
  },
  {
    id: 'destinations-model',
    project: 'destinations',
    claim: 'Trains TF-IDF with naive Bayes and picks the n-gram range and smoothing by cross-validated grid search.',
    skills: ['machine learning', 'python'],
    url: `${TOURIST_AT}/ml.py`,
  },
  {
    id: 'destinations-api',
    project: 'destinations',
    claim: 'Serves the trained model from FastAPI and returns the ten likeliest places with their coordinates.',
    skills: ['api development', 'machine learning', 'python'],
    url: `${TOURIST_AT}/app.py`,
  },
  {
    id: 'shop-layers',
    project: 'shop',
    claim: 'Each feature keeps its data, domain and presentation code apart, with BLoC for state.',
    skills: ['mobile development'],
    url: `${SHOP_AT}/ecommerce/lib/feature`,
  },
  {
    id: 'shop-tests',
    project: 'shop',
    claim: 'Unit tests cover the data sources, repositories and use cases of sign in, cart and home.',
    skills: ['testing', 'mobile development'],
    url: `${SHOP_AT}/ecommerce/test`,
  },
  {
    id: 'safety-chat',
    project: 'safety',
    claim: 'The chat screen streams messages from Cloud Firestore.',
    skills: ['firebase', 'mobile development'],
    url: `${SAFETY_AT}/women_safty/lib/chat_module/chat_screen.dart`,
  },
  {
    id: 'olist-notebook',
    project: 'olist',
    claim: 'Joins the marketplace\'s tables in pandas and charts revenue by month, year and category.',
    skills: ['data analysis', 'python'],
    url: `${OLIST_AT}/Ariba_A.ipynb`,
  },
];
