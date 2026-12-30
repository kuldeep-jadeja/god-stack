import { Fragment, useEffect, useRef, useState } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { Button } from '@astryxdesign/core/Button';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { Column, drumCentres, type Drum } from './Column';
import {
  ASKS,
  COMMANDS,
  COMPANIONS,
  HABITS,
  INSTALL,
  PHASES,
  QUESTIONS,
  REMEMBERS,
  REPO,
  WIKI_FILES,
  type PhaseId,
} from './content';
import { stoneTheme } from './theme';

const CENTRES = drumCentres();

function CommandLine({ command }: { command: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState('copied');
    } catch {
      setState('failed');
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  };
  const text = { idle: 'Copy', copied: 'Copied', failed: 'Select it' }[state];
  return (
    <li className="command-line">
      {/* Breaks between words only, never inside god-stack@god-stack. */}
      <code>
        {command.split(' ').map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            <span>{word}</span>
          </Fragment>
        ))}
      </code>
      <Button className="needs-js copy" size="sm" variant="ghost" label={`${text}: ${command}`} onClick={copy}>
        <span aria-live="polite">{text}</span>
      </Button>
    </li>
  );
}

function Header() {
  return (
    <header className="abacus container">
      <div className="abacus-slab">
        <a className="wordmark" href="#top">
          God Stack
        </a>
        <nav aria-label="Page">
          <a href="#phases">Phases</a>
          <a href="#commands">Commands</a>
          <a href="#questions">Questions</a>
          <a href={REPO}>GitHub</a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  const [out, setOut] = useState<PhaseId | null>(null);
  return (
    <section className="hero container" id="top">
      <div className="hero-words">
        <h1>God Stack</h1>
        <p className="lead">Claude Code that plans first, gets reviewed, and remembers why.</p>
        <ul className="commands" aria-label="Install in Claude Code">
          {INSTALL.map((c) => (
            <CommandLine key={c} command={c} />
          ))}
        </ul>
      </div>
      <div className="hero-column">
        <Column
          out={out}
          label="A stone column of five drums, from the base up: Recall, Plan, Build, Review, Remember. The Review drum is blue and sits out of line."
        />
        <ul className="drum-labels" aria-label="The five phases">
          {CENTRES.map(({ phase, at }) => (
            <li key={phase} style={{ top: `${at}%` }}>
              <a
                href={`#${phase}`}
                data-phase={phase}
                onPointerEnter={() => setOut(phase)}
                onPointerLeave={() => setOut(null)}
                onFocus={() => setOut(phase)}
                onBlur={() => setOut(null)}
              >
                {PHASES.find((p) => p.id === phase)!.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Habits() {
  return (
    <section className="habits container" aria-labelledby="habits-title">
      <h2 id="habits-title">Claude Code is quick. Left alone, it has three bad habits</h2>
      <ul>
        {HABITS.map((h) => (
          <li key={h.habit}>
            <h3>
              {h.habit} {h.cost}
            </h3>
            <p>{h.fix}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Phases() {
  const [at, setAt] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const steps = [...list.current!.children];
    setAt(0);
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setAt(steps.indexOf(e.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    steps.forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, []);

  return (
    <section className="phases" id="phases" aria-labelledby="phases-title">
      <div className="container phases-grid">
        <div className="phases-column">
          <Column restReview={false} laid={at === null ? undefined : at + 1} out={at === null ? null : PHASES[at].id} />
        </div>
        <div>
          <h2 id="phases-title">Five phases, laid in order</h2>
          <ol ref={list}>
            {PHASES.map((p, i) => (
              <li key={p.id} id={p.id} data-phase={p.id} data-now={at === i}>
                <h3>{p.name}</h3>
                <p>{p.what}</p>
                <p className="rule">{p.rule}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Session output. The line the user typed is set apart from what Claude answered. */
function Transcript({ text }: { text: string }) {
  const [typed, ...said] = text.split('\n');
  return (
    <pre className="transcript">
      <b>{typed}</b>
      {'\n' + said.join('\n')}
    </pre>
  );
}

function Proof() {
  return (
    <section className="proof container" aria-labelledby="proof-title">
      <h2 id="proof-title">What a run says</h2>
      <p className="lead">Real output from two small test projects, shortened. The bug was planted.</p>
      <div className="run">
        <Transcript text={REMEMBERS} />
        <div>
          <h3>It remembers</h3>
          <p>The wiki held one old lesson: pages count from 1. Claude was asked for something else, and found the code that broke it.</p>
        </div>
      </div>
      <div className="run run-late">
        <Transcript text={ASKS} />
        <div>
          <h3>It asks before it builds</h3>
          <p>PDF export stays rejected, with the reason. The open decisions come back as questions with an answer attached.</p>
        </div>
      </div>
    </section>
  );
}

const SIZES: { name: string; drums: Drum[]; when: string; runs: string }[] = [
  {
    name: 'Small',
    drums: [{ phase: 'build' }],
    when: 'One obvious edit, easy to undo.',
    runs: 'Build it, check it, stop.',
  },
  {
    name: 'Normal',
    drums: PHASES.map((p) => ({ phase: p.id })),
    when: 'A feature, or a bug with a known area.',
    runs: 'All five phases, in one or a few slices.',
  },
  {
    name: 'Large',
    drums: [
      { phase: 'recall' },
      { phase: 'plan' },
      { phase: 'build', key: 'b1', body: 40 },
      { phase: 'build', key: 'b2', body: 40 },
      { phase: 'build', key: 'b3', body: 40 },
      { phase: 'build', key: 'b4', body: 40 },
      { phase: 'review' },
      { phase: 'remember' },
    ],
    when: 'Many slices, or hard to undo.',
    runs: 'All five, with a written spec and tickets. Stop, clear the session, continue later.',
  },
];

function Sizes() {
  return (
    <section className="sizes container" aria-labelledby="sizes-title">
      <h2 id="sizes-title">It sizes the task before it starts</h2>
      <ul>
        {SIZES.map((s) => (
          <li key={s.name}>
            <Column drums={s.drums} body={64} />
            <h3>{s.name}</h3>
            <p>{s.when}</p>
            <p>{s.runs}</p>
          </li>
        ))}
      </ul>
      <p className="statement">Changes to payments, login, permissions or stored data are never small.</p>
    </section>
  );
}

/** Hairline's Riffle, loaded only when the reader gets near it. */
function CardTray() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    let figure: { destroy(): void } | undefined;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import('./tray').then(({ riffle }) => {
          if (gone) return;
          figure = riffle(el, {
            label: 'A tray of index cards. The card under the pointer stands up. Arrow keys move through the cards.',
          });
        });
      },
      { rootMargin: '600px' },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      figure?.destroy();
    };
  }, []);
  return <div className="riffle needs-js" ref={box} />;
}

function Wiki() {
  return (
    <section className="wiki" aria-labelledby="wiki-title">
      <div className="container wiki-grid">
        <div className="wiki-words">
          <h2 id="wiki-title">A wiki for what the code can’t tell you</h2>
          <p className="lead">Why a choice was made, what was rejected, what broke.</p>
          <p>
            Claude reads the index, then only the pages the task touches. They are plain Markdown files: read them, edit
            them, commit them, or keep them on your machine.
          </p>
        </div>
        <CardTray />
        <dl className="files">
          {WIKI_FILES.map((x) => (
            <div key={x.file}>
              <dt>{x.file}</dt>
              <dd>{x.holds}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Commands() {
  return (
    <section className="commands-section container" id="commands" aria-labelledby="commands-title">
      <h2 id="commands-title">Seven commands</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Type this</th>
            <th scope="col">What it does</th>
          </tr>
        </thead>
        <tbody>
          {COMMANDS.map((c) => (
            <tr key={c.id}>
              <td>
                <code>{c.command}</code>
              </td>
              <td>{c.does}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Questions() {
  return (
    <section className="questions container" id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Questions</h2>
      <div>
        {QUESTIONS.map((x) => (
          <Collapsible key={x.q} trigger={x.q} defaultIsOpen={false}>
            <p>{x.a}</p>
          </Collapsible>
        ))}
      </div>
    </section>
  );
}

function Start() {
  return (
    <section className="start container" id="install" aria-labelledby="start-title">
      <div>
        <h2 id="start-title">Start your first task</h2>
        <p>
          <a href="#top">Install the plugin</a>, restart Claude Code and open a project. It needs Python 3 on your PATH. Everything else is
          optional.
        </p>
        <ul className="commands" aria-label="First commands">
          <CommandLine command="/god-stack:wiki init" />
          <CommandLine command="/god-stack:go Add CSV export for orders" />
        </ul>
      </div>
      <div className="companions">
        <h3>Works well with</h3>
        <ul>
          {COMPANIONS.map((c) => (
            <li key={c.name}>
              <a href={c.href}>{c.name}</a> {c.does}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="plinth">
      <div className="plinth-upper">
        <nav aria-label="Repository">
          <a href={REPO}>Source on GitHub</a>
          <a href={`${REPO}/blob/main/docs/install.md`}>Install guide</a>
          <a href={`${REPO}/blob/main/docs/seats.md`}>Who owns what</a>
          <a href={`${REPO}/issues`}>Report an issue</a>
        </nav>
      </div>
      <div className="plinth-lower">
        <p>
          Made by <a href="https://github.com/kuldeep-jadeja">Kuldeep Jadeja</a>. MIT licence, with parts from{' '}
          <a href={`${REPO}/blob/main/THIRD_PARTY_NOTICES.md`}>two other projects</a>. This page uses{' '}
          <a href={`${import.meta.env.BASE_URL}licences.txt`}>open fonts and code</a>.
        </p>
      </div>
    </footer>
  );
}

export function App() {
  return (
    <Theme theme={stoneTheme}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Habits />
        <Phases />
        <Proof />
        <Sizes />
        <Wiki />
        <Commands />
        <Questions />
        <Start />
      </main>
      <Footer />
    </Theme>
  );
}
