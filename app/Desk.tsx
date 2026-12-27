'use client';

// The interactive part of the page. The job post is read in the browser at once, with no account. AI Connect's chat
// below it goes further on the visitor's own AI: it reads the whole post and answers questions about the work.

import { useRef, useState, type FormEvent } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider, type AiModuleHandle } from '@tensorpass/aiconnect-react';
import { chatPolicy, SUGGESTIONS } from '../lib/chatPolicy.ts';
import { brief } from '../lib/fit.ts';
import { readPost, SAMPLE_POST } from '../lib/post.ts';
import { FitTable, fitRowsOf } from './FitTable.tsx';

const ASK = 'Check this job post against the evidence:\n\n';
const MAX_POST = chatPolicy.maxInputLength - ASK.length;

// The site key is public. Without one the chat works through AI Wallet or OpenRouter, with no free answers.
const createClient = () => new AiConnect({ siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY });

export function Desk() {
  const [client] = useState(createClient);
  const [checked, setChecked] = useState(SAMPLE_POST);
  const form = useRef<HTMLFormElement>(null);
  const chat = useRef<AiModuleHandle>(null);
  const chatSection = useRef<HTMLElement>(null);
  const rows = readPost(checked);
  const count = (verdict: string) => rows.filter((row) => row.verdict === verdict).length;

  // Read from the form, so a post pasted before the script loaded counts too.
  const post = () => String(new FormData(form.current!).get('post') ?? '').trim();

  function check(event: FormEvent) {
    event.preventDefault();
    setChecked(post());
  }

  function askAi() {
    if (form.current!.reportValidity()) {
      chatSection.current!.scrollIntoView({ block: 'start' });
      chat.current?.ask(ASK + post());
    }
  }

  return (
    <>
      <div className="desk">
        <form className="post" ref={form} onSubmit={check}>
          <label htmlFor="post">Job post</label>
          <textarea id="post" name="post" required maxLength={MAX_POST} defaultValue={SAMPLE_POST} />
          <div className="actions">
            <button type="submit">Check the evidence</button>
            <button type="button" onClick={askAi}>Ask your AI about it</button>
          </div>
        </form>
        <section className="result" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title">{checked === SAMPLE_POST ? 'Result for the sample post' : 'Result for your post'}</h2>
          {rows.length > 0 ? (
            <>
              <p className="lede">
                {count('shown')} shown, {count('partial')} partly shown, {count('no evidence')} with no evidence
              </p>
              <FitTable rows={brief(rows)} />
            </>
          ) : <p className="lede">No skill this check knows is named in the post.</p>}
          <p className="note">
            This check looks for a fixed list of skill names and may miss some. Your own AI can read the whole post.
          </p>
        </section>
      </div>
      <section className="chat" ref={chatSection} aria-labelledby="chat-title">
        <h2 id="chat-title">Ask about the work</h2>
        <p className="lede">Answers run on your own AI account and come only from the record below.</p>
        <AiConnectProvider client={client} locale="en">
          <AiChatInline
            ref={chat}
            mcp="/api/mcp"
            system={chatPolicy.instructions}
            guards={chatPolicy}
            title="Evidence assistant"
            placeholder="Ask about a project or a skill"
            suggestions={SUGGESTIONS}
            toolLabels={{ check_fit: 'Checking the requirements', find_work: 'Reading the record' }}
            renderToolResults={(turn) => {
              const found = fitRowsOf(turn);
              return found.length > 0 ? <FitTable rows={found} /> : null;
            }}
            credit
          />
        </AiConnectProvider>
      </section>
    </>
  );
}
