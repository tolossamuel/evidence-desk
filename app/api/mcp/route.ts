// The desk's MCP server, on the site's own origin. It is stateless: each POST gets its own server and transport. Both
// tools read published data, so there is no login, and each address gets 60 requests a minute.
// Imports are relative, with extensions, so `npm test` can load this file in plain Node.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  WebStandardStreamableHTTPServerTransport,
} from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { checkToolResult } from '@tensorpass/aiconnect/guards';
import { z } from 'zod';
import { chatPolicy } from '../../../lib/chatPolicy.ts';
import { checkFit, findWork } from '../../../lib/fit.ts';
import { createRateLimit, tooManyRequests, visitorAddress } from '../../../lib/rateLimit.mjs';

const MAX_BODY_BYTES = 32_768;
const READ_ONLY = { readOnlyHint: true, openWorldHint: false };
// Counted in this process's memory. A deployment with several instances counts per instance.
const rateLimit = createRateLimit({ limit: 60, windowMs: 60_000 });

const reply = (value: unknown) => {
  const text = JSON.stringify(value);
  return checkToolResult(text, chatPolicy).ok
    ? { content: [{ type: 'text' as const, text }] }
    : { content: [{ type: 'text' as const, text: 'This result is not available.' }], isError: true };
};

function deskServer(): McpServer {
  const server = new McpServer({ name: 'evidence-desk', version: '0.1.0' });
  server.registerTool('find_work', {
    title: 'Find work',
    description: 'Find Samuel\'s projects by skill or subject. Each has a role, a summary, its limits and evidence '
      + 'with links. Without a query it lists every project. If nothing matches the answer is [], which means the '
      + 'public record shows no such work.',
    inputSchema: {
      query: z.string().max(200).optional().describe('A skill or subject, such as "LLM" or "mobile".'),
    },
    annotations: READ_ONLY,
  }, async ({ query }) => reply(findWork(query)));
  server.registerTool('check_fit', {
    title: 'Check a job\'s requirements',
    description: 'Compare a job\'s requirements with the evidence. Each comes back as "shown", "partial" (some of it '
      + 'is backed, or it asks for something code cannot show, such as years) or "no evidence", with links.',
    inputSchema: {
      requirements: z.array(z.string().min(1).max(200)).min(1).max(20)
        .describe('One short entry per requirement, such as "Python" or "3 years with Kubernetes".'),
    },
    annotations: READ_ONLY,
  }, async ({ requirements }) => reply(checkFit(requirements)));
  return server;
}

export async function POST(request: Request): Promise<Response> {
  // Vercel and nginx overwrite X-Real-IP. Behind another proxy, name the header that proxy sets.
  const allowed = rateLimit(visitorAddress(request.headers, 'x-real-ip'));
  if (!allowed.ok) {
    return tooManyRequests(allowed.retryAfterSeconds);
  }
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    maxRequestBodySize: MAX_BODY_BYTES,
  });
  await deskServer().connect(transport);
  return transport.handleRequest(request);
}

const methodNotAllowed = () =>
  Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'POST' } });

export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;
