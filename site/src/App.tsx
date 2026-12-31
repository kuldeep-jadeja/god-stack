import { Fragment, useEffect, useRef, useState } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { Button } from '@astryxdesign/core/Button';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import {
  ASKS,
  COMMANDS,
  COMPANIONS,
  FIRST,
  HABITS,
  INSTALL,
  PHASES,
  QUESTIONS,
  REMEMBERS,
  REPO,
  WIKI_FILES,
} from './content';
import { stoneTheme } from './theme';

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

function Commands({ list, label }: { list: string[]; label: string }) {
  return (
    <ul className="commands" aria-label={label}>
      {list.map((c) => (
        <CommandLine key={c} command={c} />
      ))}
    </ul>
  );
}

/** The sky and the column behind the page. three.js loads after the words are on screen. */
function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import('./scene').then(({ startScene }) => {
      if (!gone) stop = startScene(canvas.current!, dusk.current!, document.querySelector<HTMLElement>('.land')!);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return (
    <div aria-hidden="true">
      <div className="sky" />
      <div className="dusk" ref={dusk} />
      <canvas className="scene" ref={canvas} />
    </div>
  );
}

function Header() {
  return (
    <header className="top">
      <div className="wrap">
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
  return (
    <section className="hero wrap" id="top" data-pose="hero">
      <div>
        <h1>
          <span>God</span> <span>Stack</span>
        </h1>
        <p className="lead">Claude Code that plans first, gets reviewed, and remembers why.</p>
        <Commands list={INSTALL} label="Install in Claude Code" />
      </div>
    </section>
  );
}

function Habits() {
  return (
    <section className="habits wrap" aria-labelledby="habits-title">
      <h2 id="habits-title" data-pose="crook0">
        Claude Code is quick. Left alone, it has three bad habits
      </h2>
      <ul>
        {HABITS.map((h, i) => (
          <li key={h.habit} data-pose={`crook${i + 1}`}>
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
  return (
    <section className="phases wrap" id="phases" aria-labelledby="phases-title">
      <h2 id="phases-title" data-pose="open">
        Five phases, laid in order
      </h2>
      <ol>
        {PHASES.map((p, i) => (
          <li key={p.id} className="phase" id={p.id} data-phase={p.id} data-pose={`phase${i}`}>
            <div>
              <h3>{p.name}</h3>
              <p>{p.what}</p>
              <p className="rule">{p.rule}</p>
            </div>
          </li>
        ))}
      </ol>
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
    <section aria-labelledby="proof-title">
      <div className="wrap proof">
        <div>
          <h2 id="proof-title">What a run says</h2>
          <p className="lead">Real output from two small test projects, shortened. The bug was planted.</p>
        </div>
        <div>
          <figure>
            <figcaption>
              <h3>It remembers</h3>
              <p>Claude was asked for something else, and found the code that broke an old lesson.</p>
            </figcaption>
            <Transcript text={REMEMBERS} />
          </figure>
          <figure>
            <figcaption>
              <h3>It asks before it builds</h3>
              <p>The open decisions come back as questions with an answer attached.</p>
            </figcaption>
            <Transcript text={ASKS} />
          </figure>
        </div>
      </div>
    </section>
  );
}

type Drum = 'plain' | 'slice' | 'review';
const SIZES: { name: string; drums: Drum[]; when: string; runs: string }[] = [
  {
    name: 'Small',
    drums: ['plain'],
    when: 'One obvious edit, easy to undo.',
    runs: 'Build it, check it, stop.',
  },
  {
    name: 'Normal',
    drums: ['plain', 'plain', 'plain', 'review', 'plain'],
    when: 'A feature, or a bug with a known area.',
    runs: 'All five phases, in one or a few slices.',
  },
  {
    name: 'Large',
    drums: ['plain', 'plain', 'slice', 'slice', 'slice', 'slice', 'review', 'plain'],
    when: 'Many slices, or hard to undo.',
    runs: 'All five, with a written spec and tickets. Stop, clear the session, continue later.',
  },
];

/** A small column with one drum for each phase the task runs, base first. */
function Stack({ drums }: { drums: Drum[] }) {
  return (
    <div className="stack" aria-hidden="true">
      <i className="stack-base" />
      {drums.map((drum, i) => (
        <i key={i} className={`drum-${drum}`} style={{ width: 122 - (i * 14) / Math.max(drums.length - 1, 1) }} />
      ))}
      <i className="stack-cap" />
    </div>
  );
}

function Sizes() {
  return (
    <section className="sizes" aria-labelledby="sizes-title">
      <div className="wrap">
        <h2 id="sizes-title">It sizes the task before it starts</h2>
        <ul>
          {SIZES.map((s) => (
            <li key={s.name}>
              <Stack drums={s.drums} />
              <div>
                <h3>{s.name}</h3>
                <p>{s.when}</p>
                <p>{s.runs}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="statement">Changes to payments, login, permissions or stored data are never small.</p>
      </div>
    </section>
  );
}

function Wiki() {
  return (
    <section aria-labelledby="wiki-title">
      <div className="wrap wiki">
        <div>
          <h2 id="wiki-title">A wiki for what the code can’t tell you</h2>
          <p>
            Why a choice was made, what was rejected, what broke. Claude reads the index, then only the pages the task
            touches. They are plain Markdown files: read them, edit them, commit them, or keep them on your machine.
          </p>
        </div>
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

function CommandTable() {
  return (
    <section className="flush" id="commands" aria-labelledby="commands-title">
      <div className="wrap">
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
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section className="flush" id="questions" aria-labelledby="questions-title">
      <div className="wrap questions">
        <h2 id="questions-title">Questions</h2>
        <div>
          {QUESTIONS.map((x) => (
            <Collapsible key={x.q} trigger={x.q} defaultIsOpen={false}>
              <p>{x.a}</p>
            </Collapsible>
          ))}
        </div>
      </div>
    </section>
  );
}

function Start() {
  return (
    <section className="start wrap" id="install" data-pose="end" aria-labelledby="start-title">
      <div>
        <h2 id="start-title">Start your first task</h2>
        <p>
          <a href="#top">Install the plugin</a>, restart Claude Code and open a project. It needs Python 3 on your PATH. Everything else is
          optional.
        </p>
        <Commands list={FIRST} label="First commands" />
        <h3>Works well with</h3>
        <ul className="companions">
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
    <footer className="foot">
      <div className="wrap">
        <nav aria-label="Repository">
          <a href={REPO}>Source on GitHub</a>
          <a href={`${REPO}/blob/main/docs/install.md`}>Install guide</a>
          <a href={`${REPO}/blob/main/docs/seats.md`}>Who owns what</a>
          <a href={`${REPO}/issues`}>Report an issue</a>
        </nav>
        <p>
          Made by <a href="https://github.com/kuldeep-jadeja">Kuldeep Jadeja</a>. MIT licence. Built with{' '}
          <a href={`${import.meta.env.BASE_URL}licences.txt`}>open fonts and code</a>.
        </p>
      </div>
    </footer>
  );
}

export function App() {
  return (
    <Theme theme={stoneTheme} mode="light">
      <Backdrop />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Habits />
        <Phases />
        <div className="land">
          <Proof />
          <Sizes />
          <Wiki />
          <CommandTable />
          <Questions />
        </div>
        <Start />
      </main>
      <Footer />
    </Theme>
  );
}
