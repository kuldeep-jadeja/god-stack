import { readdir, readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { dependencies } from '../../package.json';

/** The licences of everything the page ships: "dependencies" lists those, "devDependencies" the tools. */
export const GET: APIRoute = async () => {
  const texts = await Promise.all(
    Object.keys(dependencies).map(async (name) => {
      const dir = `./node_modules/${name}/`;
      const file = (await readdir(dir)).find((f) => /^licen[cs]e/i.test(f));
      if (!file) throw new Error(`${name} ships no licence file`);
      return `${name}\n${'='.repeat(name.length)}\n\n${(await readFile(dir + file, 'utf8')).trim()}\n`;
    }),
  );
  return new Response(texts.join('\n\n'));
};
