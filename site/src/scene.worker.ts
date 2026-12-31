import { createScene, type Change, type News } from './scene';

let change: (change: Change) => void;
addEventListener('message', ({ data }: MessageEvent<Change | { canvas: OffscreenCanvas }>) => {
  if ('canvas' in data) change = createScene(data.canvas, (news: News) => postMessage(news));
  else change(data);
});
