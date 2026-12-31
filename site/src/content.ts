// Every line here comes from README.md, docs/ and skills/. Change those first, then this file.
export const REPO = 'https://github.com/kuldeep-jadeja/god-stack';

export const INSTALL = [
  '/plugin marketplace add kuldeep-jadeja/god-stack',
  '/plugin install god-stack@god-stack',
];

export const FIRST = ['/god-stack:wiki init', '/god-stack:go Add CSV export for orders'];

export type PhaseId = 'recall' | 'plan' | 'build' | 'review' | 'remember';

export const PHASES: { id: PhaseId; name: string; what: string; rule: string }[] = [
  {
    id: 'recall',
    name: 'Recall',
    what: 'Reads the project wiki and your last handoff.',
    rule: 'Don’t ask what was already decided.',
  },
  {
    id: 'plan',
    name: 'Plan',
    what: 'Interviews you, then cuts the work into slices that each run on their own.',
    rule: 'No product code until you approve.',
  },
  {
    id: 'build',
    name: 'Build',
    what: 'One slice at a time, test first where a test is cheap. The smallest change that works.',
    rule: 'Fix the cause, not the symptom.',
  },
  {
    id: 'review',
    name: 'Review',
    what: 'A separate agent reviews the code. If there are screens, another one uses the app in a browser.',
    rule: 'The builder never approves its own work.',
  },
  {
    id: 'remember',
    name: 'Remember',
    what: 'Writes decisions and lessons to the wiki, where the next Recall finds them.',
    rule: 'Record why, not what the code already says.',
  },
];

export const HABITS = [
  {
    habit: 'It guesses what you meant',
    cost: 'and builds the wrong thing well.',
    fix: 'Plan interviews you first. Every question comes with a recommended answer, so you can reply “yes to all”.',
  },
  {
    habit: 'It approves its own work',
    cost: 'in the conversation that wrote the bug.',
    fix: 'Review belongs to an agent that didn’t write the code.',
  },
  {
    habit: 'It forgets',
    cost: 'and suggests the idea you rejected last week.',
    fix: 'Remember writes the reason down. Recall reads it before the next plan.',
  },
];

export const REMEMBERS = `> /god-stack:go Add a function that returns the row range label for a page, like '21-40'

Found bug: src/page.js:1 has page * size. Wiki lesson pages-from-1 (2026-12-01) says pages start at 1, so offset must be (page - 1) * size. Now page 1 skips the first page of orders.`;

export const ASKS = `> /god-stack:go Add order export for customers

Recall: export is CSV only. PDF rejected 2026-12-01 because customers paste into Excel. Not reopening.

Q1 - Who runs export: customer downloads only their own orders?
     Yes, own orders only.
Q4 - Rows: one row per order, not one per line item?
     Yes, one per order.

No product code until you approve the plan.`;

export const WIKI_FILES = [
  { file: 'index.md', holds: 'Every page, one line each' },
  { file: 'log.md', holds: 'What changed, and when' },
  { file: 'architecture.md', holds: 'How the parts fit together, and why' },
  { file: 'decisions/', holds: 'One page per decision' },
  { file: 'lessons/', holds: 'One page per thing that broke or surprised us' },
  { file: 'plans/', holds: 'Specs and tickets for large tasks' },
];

export const COMMANDS = [
  { id: 'go', command: '/god-stack:go <task>', does: 'Takes a task through the five phases' },
  { id: 'continue', command: '/god-stack:go continue <task>', does: 'Picks up a task after /clear or a restart' },
  { id: 'init', command: '/god-stack:wiki init', does: 'Starts the project wiki in knowledge/wiki/' },
  { id: 'update', command: '/god-stack:wiki update', does: 'Records decisions and lessons' },
  { id: 'ask', command: '/god-stack:wiki ask <question>', does: 'Answers from the wiki' },
  { id: 'lint', command: '/god-stack:wiki lint', does: 'Finds stale, contradictory or unlinked pages' },
  { id: 'doctor', command: '/god-stack:doctor', does: 'Shows whether the wiki and the optional tools are ready' },
];

export const QUESTIONS = [
  {
    q: 'How do I stop Claude Code from forgetting my project between sessions?',
    a: 'Run /god-stack:wiki init once. Claude keeps short Markdown pages on decisions, architecture and lessons in knowledge/wiki/, and each new session is told to read the index before planning. If the repo belongs to a client or employer, choose “local only” and git ignores them.',
  },
  {
    q: 'How is the wiki different from CLAUDE.md?',
    a: 'CLAUDE.md loads in full in every session, so it should stay short and hold instructions. The wiki holds history: what was decided, what was rejected, what broke. Claude reads its index, then only the pages the task touches.',
  },
  {
    q: 'Does it use a lot of context or tokens?',
    a: 'About 200 tokens per session, plus about 120 in a project with a wiki. A full run loads roughly 5,000 tokens of instructions, a piece at a time. The interview and the separate review do use more tokens than asking Claude to just write the code. These are estimates.',
  },
  {
    q: 'Do I have to use all five phases every time?',
    a: 'No. Small, obvious edits are built, checked and done. You can also overrule the size it picks.',
  },
  {
    q: 'Does it work outside Claude Code?',
    a: 'It is built and tested for Claude Code only. The skills are Markdown, but the plugin format, hook and commands are Claude Code’s.',
  },
  {
    q: 'Is it proven to write better code?',
    a: 'Not yet. The examples on this page are single runs on small projects, not a benchmark. If you compare it with plain Claude Code, please open an issue with what you found, including when it lost.',
  },
];

export const COMPANIONS = [
  {
    name: 'opus-hub-routing',
    href: 'https://github.com/kuldeep-jadeja/opus-hub-routing',
    does: 'picks the model for each piece of work',
  },
  {
    name: 'handoff',
    href: 'https://github.com/kuldeep-jadeja/claude-handoff-plugin',
    does: 'saves where you stopped and loads it next session',
  },
  {
    name: 'gstack',
    href: 'https://github.com/garrytan/gstack',
    does: 'adds a second review before a pull request',
  },
];
