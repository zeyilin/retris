// Builds the deployable site: tris/ → dist/.
//
// Inlines every local stylesheet and script that index.html references, so the
// whole game arrives in one small request, and stamps the build hash that the
// service worker uses to roll out updates. The source in tris/ also runs as is
// from any static server, without this step.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const SRC = new URL('./tris/', import.meta.url);
const OUT = new URL('./dist/', import.meta.url);
const STYLES = /[ \t]*<link rel="stylesheet" href="([^"]+)">\n/g;
const SCRIPTS = /[ \t]*<script src="([^"]+)"><\/script>\n/g;

const read = path => readFile(new URL(path, SRC), 'utf8');
const concat = async paths => (await Promise.all(paths.map(read))).join('\n');

let html = await read('index.html');
const cssPaths = [...html.matchAll(STYLES)].map(m => m[1]);
const jsPaths = [...html.matchAll(SCRIPTS)].map(m => m[1]);
if (!cssPaths.length || !jsPaths.length) throw new Error('No stylesheets or scripts found in index.html');

const target = 'safari15';
const css = await transform(await concat(cssPaths), { loader: 'css', minify: true, target });
const js = await transform(await concat(jsPaths), {
    loader: 'js', minify: true, target, format: 'iife', treeShaking: true
});
if (/<\/(script|style)/i.test(js.code + css.code)) throw new Error('Cannot inline a closing tag');

html = html
    .replace(STYLES, '').replace(SCRIPTS, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s+/gm, '')
    // Replacer functions, because "$" is special in replacement strings.
    .replace('</head>', () => `<style>${css.code.trim()}</style>\n</head>`)
    .replace('</body>', () => `<script>window.TRIS_BUILD="__BUILD__";${js.code.trim()}</script>\n</body>`);

const worker = await read('sw.js');
const build = createHash('sha256').update(html).update(worker)
    .update(await read('manifest.webmanifest')).update(await read('icons/icon.svg'))
    .digest('hex').slice(0, 12);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
await cp(new URL('icons/', SRC), new URL('icons/', OUT), { recursive: true });
await cp(new URL('manifest.webmanifest', SRC), new URL('manifest.webmanifest', OUT));
await writeFile(new URL('index.html', OUT), html.replaceAll('__BUILD__', build));
await writeFile(new URL('sw.js', OUT), worker.replaceAll('__BUILD__', build));
console.log(`dist/ built (${build}, index.html ${html.length} bytes)`);
