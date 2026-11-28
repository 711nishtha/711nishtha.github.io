import type { MouseEvent } from 'react';
import { RevealLines, Rise, ScrubWords } from '../components/Reveal';
import { profile } from '../data/profile';
import { bySlug } from '../data/projects';
import { navigate } from '../lib/router';

// Habits that recur across the repositories — each one pointed at the work that shows it.
const habits = [
  {
    title: 'Rules before models',
    text: 'I like deterministic guards around the models: a Python veto no prompt can bypass, a rules pass before any LLM call, a safety gate that redacts instructions hidden in images.',
    refs: ['email-triage-agent-society', 'message-notification-router', 'multimodal-claim-verifier'],
  },
  {
    title: 'Write the limits down',
    text: 'My READMEs say what the project does not do — revocation windows, inflated metrics, what a browser can never see. Honest scope is part of the design.',
    refs: ['auth-from-first-principles', 'financial-fraud-detection', 'invigilate'],
  },
  {
    title: 'Prove it, repeatably',
    text: 'Same seed, same night, bit for bit across three operating systems. Insertions verified chunk by chunk. Dataset assumptions asserted before every run.',
    refs: ['hauntedjvm', 'human-type', 'message-notification-router'],
  },
  {
    title: 'Interfaces for everyone',
    text: 'Keyboard-complete, screen-reader-tested, reduced-motion aware. A sonification built for blind listeners first; a 3D museum you can walk with arrow keys.',
    refs: ['earth-jukebox', 'calce-museum'],
  },
];

export function About() {
  const open = (e: MouseEvent, slug: string, title: string) => {
    e.preventDefault();
    navigate(`/work/${slug}`, title);
  };

  return (
    <section id="about" aria-labelledby="about-title" className="relative px-[clamp(1rem,3vw,2.5rem)] py-[clamp(6rem,14vw,12rem)]">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-3">
          <h2 id="about-title" className="label flex items-center gap-3">
            <span className="text-red">02</span>
            <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
            About
          </h2>
        </div>
        <div className="md:col-span-9">
          <ScrubWords
            text={profile.intro}
            className="serif-text text-[clamp(1.9rem,4.4vw,4.4rem)] leading-[1.04] tracking-[-0.02em]"
          />
          <RevealLines
            as="p"
            className="mt-10 text-[clamp(1.4rem,2.6vw,2.4rem)] text-red"
            lineClassName="display-italic"
            lines={[profile.creed]}
          />
        </div>
      </div>

      {/* Index cards */}
      <div className="mt-[clamp(4rem,9vw,8rem)] grid grid-cols-1 divide-y divide-line overflow-hidden rounded-[1.25rem] border rule md:grid-cols-3 md:divide-x md:divide-y-0">
        <Rise className="p-6 md:p-8">
          <p className="label text-muted">Studying</p>
          <p className="serif-text mt-4 text-2xl leading-tight">{profile.education.degree}</p>
          <p className="mt-2 text-muted">{profile.education.specialisation}</p>
          <p className="mt-6 text-sm">{profile.education.school}</p>
          <p className="label mt-1 text-muted">
            {profile.education.years} · {profile.education.grade}
          </p>
        </Rise>
        <Rise className="p-6 md:p-8" delay={0.08}>
          <p className="label text-muted">Drawn to</p>
          <ul className="mt-4 space-y-1.5">
            {profile.interests.map((i) => (
              <li key={i} className="serif-text flex items-baseline gap-3 text-xl">
                <span className="text-xs text-red" aria-hidden="true">
                  ✦
                </span>
                {i}
              </li>
            ))}
          </ul>
        </Rise>
        <Rise className="p-6 md:p-8" delay={0.16}>
          <p className="label text-muted">Looking for</p>
          <p className="serif-text mt-4 text-2xl leading-tight">{profile.seeking}</p>
          <p className="mt-6 text-sm text-muted">
            Previously {profile.school.name} — {profile.school.detail}.
          </p>
        </Rise>
      </div>

      {/* Habits, with receipts */}
      <div className="mt-[clamp(4rem,9vw,8rem)]">
        <div className="mb-8 flex items-end justify-between gap-6 border-b rule pb-4">
          <h3 className="display text-[clamp(2.2rem,5vw,4.5rem)]">
            How I <em className="display-italic text-red">work</em>
          </h3>
          <p className="label max-w-[26ch] text-right text-muted">Recurring habits — each one with receipts</p>
        </div>
        <ol className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
          {habits.map((h, i) => (
            <Rise as="li" key={h.title} delay={(i % 2) * 0.08} className="grid grid-cols-[auto_1fr] gap-5">
              <span className="display text-[3.2rem] leading-[0.8] text-red">{i + 1}</span>
              <div>
                <p className="serif-text text-[1.6rem] leading-tight">{h.title}</p>
                <p className="mt-3 max-w-[52ch] leading-relaxed text-muted">{h.text}</p>
                <p className="label mt-4 flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted">See —</span>
                  {h.refs.map((slug) => {
                    const p = bySlug(slug)!;
                    return (
                      <a key={slug} href={`/work/${slug}`} onClick={(e) => open(e, slug, p.title)} className="ulink">
                        {p.no} {p.title}
                      </a>
                    );
                  })}
                </p>
              </div>
            </Rise>
          ))}
        </ol>
      </div>
    </section>
  );
}
