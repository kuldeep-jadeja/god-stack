import type { Change, News } from './scene';

// The page's side of the column: it reports scrolling, size and the pointer to the scene, and shows
// what comes back. The scene runs in a worker, so building it never holds up a scroll or a tap.

const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

export async function raise() {
  const canvas = find<HTMLCanvasElement>('.scene'), dusk = find('.dusk'), land = find('.land');
  const hear = (news: News) => {
    if ('ready' in news) canvas.dataset.ready = '';
    else dusk.style.opacity = String(news.warm);
  };

  let tell: (change: Change) => void;
  if ('transferControlToOffscreen' in canvas) {
    const worker = new Worker(new URL('./scene.worker.ts', import.meta.url), { type: 'module' });
    worker.addEventListener('message', (e: MessageEvent<News>) => hear(e.data));
    const offscreen = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: offscreen }, [offscreen]);
    tell = (change) => worker.postMessage(change);
  } else {
    const { createScene } = await import('./scene');
    tell = createScene(canvas, hear);
  }

  const poses = [...document.querySelectorAll<HTMLElement>('[data-pose]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const size = () => ({ width: innerWidth, height: innerHeight, density: Math.min(devicePixelRatio, 2) });
  function measure(): Change {
    const ground = land.getBoundingClientRect();
    return {
      scroll: scrollY,
      still: still.matches,
      land: { top: ground.top + scrollY, bottom: ground.bottom + scrollY },
      // The first pose belongs to the top of the page, however tall its section is.
      marks: poses.map((el, i) => {
        const box = el.getBoundingClientRect();
        return { at: i ? box.top + scrollY + box.height / 2 : innerHeight / 2, pose: el.dataset.pose! };
      }),
    };
  }

  tell({ ...size(), ...measure() });
  addEventListener('scroll', () => tell({ scroll: scrollY }), { passive: true });
  addEventListener('resize', () => tell({ ...size(), ...measure() }));
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') tell({ pointer: { x: e.clientX, y: e.clientY, dx: e.movementX } });
  });
  still.addEventListener('change', () => tell(measure()));
  // Fonts loading or a question opening moves the marks.
  new ResizeObserver(() => tell(measure())).observe(document.body);
}
