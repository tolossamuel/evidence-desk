// The page, a server component: the record is in the server's HTML, readable with no AI account and no script.

import { EVIDENCE, PROFILE, PROJECTS } from '../lib/evidence.ts';
import { Desk } from './Desk.tsx';

export default function Home() {
  return (
    <main>
      <header className="masthead">
        <h1>{PROFILE.name}</h1>
        <p>
          Paste a job post. You get back which requirements my public code backs, a link to the file or commit for each,
          and the ones it does not show.
        </p>
        <a href={PROFILE.github}>GitHub profile</a>
      </header>
      <Desk />
      <section className="record" aria-labelledby="record-title">
        <h2 id="record-title">The full record</h2>
        <p className="lede">Everything the assistant can draw on. It has no other source about me.</p>
        {PROJECTS.map((project) => (
          <article key={project.id}>
            <div className="about">
              <h3><a href={project.repo}>{project.title}</a></h3>
              <p className="role">{project.year}. {project.role}.</p>
              <p>{project.summary}</p>
              <p className="limits">{project.limits}</p>
            </div>
            <ul>
              {EVIDENCE.filter((entry) => entry.project === project.id).map((entry) => (
                <li key={entry.id}>
                  <a href={entry.url}>{entry.claim}</a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </main>
  );
}
