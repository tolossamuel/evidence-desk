// The route as the chat meets it: AI Connect's own McpToolSource calls the handler, with no server running.

import assert from 'node:assert/strict';
import test from 'node:test';
import { McpToolSource } from '@tensorpass/aiconnect';
import { DELETE, GET, POST } from './route.ts';

const source = () => new McpToolSource('http://localhost:3000/api/mcp', 'test', {
  fetch: (url, init) => POST(new Request(url, init)),
  announce: false,
});

test('the chat sees two tools', async () => {
  const tools = await source().listTools();
  assert.deepEqual(tools.map(({ name }) => name).sort(), ['check_fit', 'find_work']);
});

test('check_fit returns evidence and gaps as JSON', async () => {
  const answer = await source().callTool('check_fit', { requirements: ['Python', 'Kubernetes'] });
  const rows = JSON.parse(answer as string);
  assert.deepEqual(rows.map((row: { verdict: string }) => row.verdict), ['shown', 'no evidence']);
});

test('find_work passes the result guard for every project', async () => {
  const answer = await source().callTool('find_work', {});
  assert.ok(JSON.parse(answer as string).length > 1);
});

test('GET and DELETE get 405', () => {
  assert.equal(GET().status, 405);
  assert.equal(DELETE().status, 405);
});

test('an address past 60 requests a minute gets 429', async () => {
  const ping = () => POST(new Request('http://localhost:3000/api/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json', accept: 'application/json, text/event-stream', 'x-real-ip': '198.51.100.7',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
  }));
  for (let count = 0; count < 60; count += 1) {
    assert.equal((await ping()).status, 200);
  }
  assert.equal((await ping()).status, 429);
});
