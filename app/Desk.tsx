'use client';

// The interactive part of the page: the job post form and AI Connect's inline chat, which answers on the visitor's
// own AI account. The form sends the post to the chat, whose model splits it into requirements and calls check_fit.

import { useRef, useState, type FormEvent } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider, type AiModuleHandle } from '@tensorpass/aiconnect-react';
import { chatPolicy, SUGGESTIONS } from '../lib/chatPolicy.ts';
import { FitTable, fitRowsOf } from './FitTable.tsx';

const ASK = 'Check this job post against the evidence:\n\n';
const MAX_POST = chatPolicy.maxInputLength - ASK.length;

// The site key is public. Without one the chat works through AI Wallet or OpenRouter, with no free answers.
const createClient = () => new AiConnect({ siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY });

export function Desk() {
  const [client] = useState(createClient);
  const chat = useRef<AiModuleHandle>(null);

  // Read on submit, so a post pasted before the script loaded counts too.
  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const post = String(new FormData(event.currentTarget).get('post') ?? '');
    if (post.trim()) {
      chat.current?.ask(ASK + post.trim());
    }
  }

  return (
    <section className="desk" aria-label="Check a job post">
      <form className="post" onSubmit={check}>
        <label htmlFor="post">Job post</label>
        <textarea id="post" name="post" required maxLength={MAX_POST}
          placeholder="Paste the requirements, or the whole post" />
        <button type="submit">Check the evidence</button>
      </form>
      <AiConnectProvider client={client} locale="en">
        <AiChatInline
          ref={chat}
          mcp="/api/mcp"
          system={chatPolicy.instructions}
          guards={chatPolicy}
          title="Ask about the work"
          intro="Answers run on your own AI account and come only from the record below."
          placeholder="Ask about a project or a skill"
          suggestions={SUGGESTIONS}
          toolLabels={{ check_fit: 'Checking the requirements', find_work: 'Reading the record' }}
          renderToolResults={(turn) => {
            const rows = fitRowsOf(turn);
            return rows.length > 0 ? <FitTable rows={rows} /> : null;
          }}
          credit
        />
      </AiConnectProvider>
    </section>
  );
}
