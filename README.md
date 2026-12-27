# Evidence Desk

A portfolio that answers a recruiter from code. Paste a job post, and it shows which requirements Samuel Tolossa's public repositories back, with a link to the file or commit for each, and which they do not.

The chat runs on [AI Connect](https://github.com/tensorpass/aiconnect), so each answer uses the visitor's own AI account and the site holds no provider key.

## How it stays honest

A chatbot on a portfolio tends to oversell. Here the model never decides a verdict:

1. `lib/evidence.ts` holds every claim, each tied to a public file or commit.
2. The visitor's model splits the job post into requirements and calls `check_fit` on the site's MCP server.
3. `lib/fit.ts` matches them with plain code. "Kubernetes" returns no evidence. "5+ years of Python" and "React Native" return partly shown, because the record backs only part of what they ask.
4. The page draws the table from the tool's result, so the model cannot reword a verdict or a link.

The model still writes the short summary beside the table, guided by the instructions in `lib/chatPolicy.ts`. The matcher knows a fixed list of skill words, so an unusual synonym can come back as no evidence.

## Run it

Node.js 22.18 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. To chat, use a browser with AI Wallet or sign in with OpenRouter.

A [TensorPass site key](https://github.com/tensorpass/aiconnect#the-site-key) also gives visitors free answers with no sign in. Put it in `.env.local` and in the host's build environment:

```bash
NEXT_PUBLIC_TENSORPASS_SITE_KEY=tpk_...
```

## Check it

| Command | What it checks |
| --- | --- |
| `npm test` | The matcher, the record, and the MCP route called through AI Connect's own `McpToolSource` |
| `npm run typecheck` | Types |
| `npm run check-links` | Every evidence link still opens |

## Use it for your own work

Replace the entries in `lib/evidence.ts` and the name in `lib/chatPolicy.ts`. A test fails if a skill in the list has no claim behind it.

## Credits

`lib/rateLimit.mjs` comes from AI Connect's Next.js example, and the MCP route follows its structure. Both are under the Apache License 2.0, as is this project.
