// Runs after both builds. Writes the rendered page into dist/index.html, so it reads without
// JavaScript, and collects the licences of everything the page ships.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';

const at = (path) => new URL(path, import.meta.url);
const { render } = await import('./.ssr/entry-server.js');
const html = await readFile(at('./dist/index.html'), 'utf8');
const slot = '<div id="root"></div>';
if (!html.includes(slot)) throw new Error('prerender: #root slot not found in dist/index.html');
await writeFile(at('./dist/index.html'), html.replace(slot, () => `<div id="root">${render()}</div>`));
await rm(at('./.ssr'), { recursive: true, force: true });

const { dependencies } = JSON.parse(await readFile(at('./package.json'), 'utf8'));
const texts = await Promise.all(
  Object.keys(dependencies).map(async (name) => {
    const dir = `./node_modules/${name}/`;
    const file = (await readdir(at(dir))).find((f) => /^licen[cs]e/i.test(f));
    // A package that ships no licence file needs a copy in licences/, from its repository.
    const path = file ? dir + file : `./licences/${name.replace('@', '').replace('/', '-')}.txt`;
    return `${name}\n${'='.repeat(name.length)}\n\n${(await readFile(at(path), 'utf8')).trim()}\n`;
  }),
);
await writeFile(at('./dist/licences.txt'), texts.join('\n\n'));
console.log('prerendered dist/index.html, wrote dist/licences.txt');
