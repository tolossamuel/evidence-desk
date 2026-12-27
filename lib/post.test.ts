import assert from 'node:assert/strict';
import test from 'node:test';
import { SKILLS } from './evidence.ts';
import { checkFit } from './fit.ts';
import { NOT_IN_RECORD, readPost, SAMPLE_POST } from './post.ts';

const verdicts = (post: string) => Object.fromEntries(readPost(post).map((row) => [row.requirement, row.verdict]));

test('the sample post shows matches, gaps and the demand code cannot prove', () => {
  assert.deepEqual(verdicts(SAMPLE_POST), {
    Python: 'shown', TypeScript: 'shown', 'LLM applications': 'shown', RAG: 'shown', 'tool calling': 'shown',
    FastAPI: 'shown', Docker: 'shown', SQL: 'shown', 'Model evaluation': 'no evidence',
    'vector databases': 'no evidence', Kubernetes: 'no evidence', AWS: 'no evidence', 'machine learning': 'shown',
    '3+ years of machine learning in production': 'partial',
  });
});

test('prose works as well as bullets', () => {
  assert.deepEqual(verdicts('We need someone who knows PyTorch and Flutter. A degree is a plus.'), {
    PyTorch: 'no evidence', Flutter: 'shown', 'A degree is a plus': 'no evidence',
  });
});

test('a longer name is not read as the backed word inside it', () => {
  assert.deepEqual(verdicts('React Native'), { 'React Native': 'no evidence' });
  assert.deepEqual(verdicts('API Gateway, JavaScript, HTML'), { 'API Gateway': 'no evidence' });
});

test('a skill gives one row under every name the post uses', () => {
  assert.deepEqual(verdicts('Python. More python. Mobile work in Flutter'), {
    Python: 'shown', 'Mobile, Flutter': 'shown',
  });
});

test('everyday words are not skills', () => {
  assert.deepEqual(readPost('Take a rest, then join the rest of a curious team in our cloth and rag trade'), []);
});

test('no name is both backed and listed as missing', () => {
  const backed = new Set(Object.values(SKILLS).flat().map((word: string) => word.toLowerCase()));
  for (const word of NOT_IN_RECORD) {
    assert.ok(!backed.has(word.toLowerCase()), word);
    assert.notEqual(checkFit([word])[0].verdict, 'shown', word);
  }
});
