import { raise } from './stage';

// The words are plain HTML, rendered at build time (entry-server.tsx). This file adds the two things
// that need a script: the copy buttons and the column.

const status = document.querySelector<HTMLElement>('[role=status]')!;
const timers = new WeakMap<HTMLElement, number>();

document.addEventListener('click', async (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-copy]');
  if (!button) return;
  let text = 'Copied';
  try {
    await navigator.clipboard.writeText(button.dataset.copy!);
  } catch {
    text = 'Select it';
  }
  button.textContent = status.textContent = text;
  clearTimeout(timers.get(button));
  timers.set(button, window.setTimeout(() => {
    button.textContent = 'Copy';
    status.textContent = '';
  }, 2000));
});

// three.js is the heaviest part of the page, so it waits until the browser has nothing better to do.
const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(raise, { timeout: 2000 }) : setTimeout(raise, 200));
if (document.readyState === 'complete') whenIdle();
else addEventListener('load', whenIdle, { once: true });
