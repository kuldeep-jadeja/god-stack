import { useEffect, useRef } from 'react';
import type { PhaseId } from './content';

/*
 * The column from the README banner, drawn from the same measurements: every drum is a cylinder
 * with a flute each 9 degrees, seen from slightly above. The banner is this drawing at turn 0.
 * Because the flutes are real angles, a drum can turn: the one under the pointer follows it, its
 * neighbours follow a little, and all of them coast to a stop.
 */
const CX = 144;
const STEP = 9;
const FLUTES = 20;
const TOP = 48;
const REST_REVIEW = 16;
const rad = (deg: number) => (deg * Math.PI) / 180;
const f = (n: number) => n.toFixed(2);

export type Drum = { phase: PhaseId; key?: string; body?: number };

const FIVE: Drum[] = [
  { phase: 'recall' },
  { phase: 'plan' },
  { phase: 'build' },
  { phase: 'review' },
  { phase: 'remember' },
];

function flute(k: number, turn: number, r: number, ry: number, top: number, body: number) {
  const phi = -90 + k * STEP + (((turn % STEP) + STEP) % STEP);
  const shown = phi > -86 && phi < 86;
  const s = Math.sin(rad(phi));
  const y = top + ry * Math.cos(rad(phi)) + 5;
  return {
    d: `M${f(CX + r * s)} ${f(y)}V${f(y + body - 10)}`,
    w: f(s > 0 ? 0.9 + 1.9 * s ** 1.5 : 0.9),
    o: shown ? 1 : 0,
  };
}

function layout(drums: Drum[], body: number) {
  // Bottom drum first in `drums`; it is the widest, as on the banner.
  const total = drums.reduce((h, d) => h + (d.body ?? body) + 4, 0);
  let y = TOP + total;
  const placed = drums.map((d, i) => {
    const h = d.body ?? body;
    y -= h + 4;
    const r = 100.7 - (drums.length > 1 ? (i * 11.4) / (drums.length - 1) : 0);
    return { ...d, id: d.key ?? d.phase, h, top: y, r, ry: r * 0.11 };
  });
  return { placed, foot: TOP + total };
}

type Props = {
  drums?: Drum[];
  body?: number;
  /** Phases laid so far. Drums past this count wait as faint outlines. */
  laid?: number;
  /** The drum pushed out of line. */
  out?: PhaseId | null;
  /** Review sits out of line at rest, as on the banner. */
  restReview?: boolean;
  live?: boolean;
  label?: string;
};

export function Column({ drums = FIVE, body = 84, laid, out = null, restReview = true, live = true, label }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const outRef = useRef(out);
  const kick = useRef<() => void>(() => {});
  const { placed, foot } = layout(drums, body);
  const height = foot + 46;
  const isLaid = (i: number) => laid === undefined || i < laid;
  const rest = (phase: PhaseId) => (restReview && phase === 'review' ? REST_REVIEW : 0);

  useEffect(() => {
    outRef.current = out;
    kick.current();
  }, [out]);

  useEffect(() => {
    const el = svg.current;
    if (!el || !live) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const { placed } = layout(drums, body);
    const parts = placed.map((d, i) => {
      const g = el.querySelector<SVGGElement>(`[data-drum="${i}"]`)!;
      return { d, g, lines: [...g.querySelectorAll<SVGPathElement>('[data-flute]')], turn: 0, spin: 0, x: rest(d.phase), v: 0 };
    });
    let frame = 0;
    let last = 0;
    let over = -1;

    const goal = (p: (typeof parts)[number], i: number) => {
      if (outRef.current) return p.d.phase === outRef.current ? REST_REVIEW : 0;
      return rest(p.d.phase) + (i === over ? 8 : 0);
    };
    const paint = (p: (typeof parts)[number]) => {
      p.g.setAttribute('transform', `translate(${f(p.x)} 0)`);
      p.lines.forEach((line, k) => {
        const n = flute(k, p.turn, p.d.r, p.d.ry, p.d.top, p.d.h);
        line.setAttribute('d', n.d);
        line.setAttribute('stroke-width', n.w);
        line.setAttribute('opacity', String(n.o));
      });
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      let moving = false;
      parts.forEach((p, i) => {
        const to = goal(p, i);
        if (still.matches) {
          p.x = to;
          p.spin = 0;
        } else {
          // Critically damped, so a drum slides like stone and never bounces.
          p.v += (110 * (to - p.x) - 21 * p.v) * dt;
          p.x += p.v * dt;
          p.turn += p.spin * dt;
          p.spin *= Math.exp(-3.2 * dt);
          if (Math.abs(p.spin) > 0.4 || Math.abs(p.v) > 0.05 || Math.abs(to - p.x) > 0.05) moving = true;
          else p.x = to;
        }
        paint(p);
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    kick.current = wake;

    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const scale = height / box.height;
      const y = (e.clientY - box.top) * scale;
      over = parts.findIndex((p) => y >= p.d.top + 4 && y < p.d.top + p.d.h + 4);
      if (over >= 0 && !still.matches) {
        // Pointer travel along the surface, as degrees of turn.
        const push = ((e.movementX * scale) / parts[over].d.r) * (180 / Math.PI) * 9;
        parts.forEach((p, i) => {
          const share = [1, 0.3, 0.08][Math.abs(i - over)] ?? 0;
          p.spin = Math.max(-260, Math.min(260, p.spin + push * share * 0.35));
        });
      }
      wake();
    };
    const leave = () => {
      over = -1;
      wake();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    // The first paint is already correct; this only settles a drum asked for before mount.
    wake();
    return () => {
      cancelAnimationFrame(frame);
      kick.current = () => {};
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
    // The drums, size and rest pose of a given column never change after mount.
  }, [live]);

  const capR = placed[placed.length - 1].r;
  const complete = laid === undefined || laid >= placed.length;

  return (
    <svg
      ref={svg}
      className="column"
      viewBox={`0 0 288 ${height}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className="column-stone">
        <rect x={26.2} y={foot - 0.3 + 1} width={235.6} height={13} rx={2} />
        <rect x={7.2} y={foot + 13.7} width={273.6} height={16} rx={2} />
      </g>
      {placed.map((d, i) => (
        <g
          key={d.id}
          data-drum={i}
          data-phase={d.phase}
          data-laid={isLaid(i)}
          className="drum"
          transform={`translate(${rest(d.phase)} 0)`}
        >
          <path
            className="drum-body"
            d={`M${f(CX - d.r)} ${f(d.top)}V${f(d.top + d.h)}A${f(d.r)} ${f(d.ry)} 0 0 0 ${f(CX + d.r)} ${f(d.top + d.h)}V${f(d.top)}A${f(d.r)} ${f(d.ry)} 0 0 1 ${f(CX - d.r)} ${f(d.top)}Z`}
          />
          <g className="drum-flutes">
            {Array.from({ length: FLUTES }, (_, k) => {
              const n = flute(k, 0, d.r, d.ry, d.top, d.h);
              return <path key={k} data-flute d={n.d} strokeWidth={n.w} opacity={n.o} />;
            })}
          </g>
        </g>
      ))}
      <g className="column-stone capital" data-laid={complete}>
        <path
          d={`M22.4 23H265.6C258 38 239 43 ${f(CX + capR + 2.8)} ${TOP}H${f(CX - capR - 2.8)}C49 43 30 38 22.4 23Z`}
        />
        <rect x={14.8} y={8} width={258.4} height={15} rx={2} />
      </g>
    </svg>
  );
}

/** Where a drum's middle sits, as a share of the column's height. Used to line labels up. */
export function drumCentres(body = 84) {
  const { placed, foot } = layout(FIVE, body);
  return placed.map((d) => ({ phase: d.phase, at: ((d.top + d.ry * 0.5 + d.h / 2) / (foot + 46)) * 100 }));
}
