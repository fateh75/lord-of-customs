import fs from 'node:fs';
import { build } from 'esbuild';
const str = p => fs.readFileSync(p, 'utf8');
const bundle = async (file, opts = {}) => (await build({
  entryPoints: [file],
  bundle: true,
  minify: true,
  write: false,
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  ...opts
})).outputFiles[0].text;
const script = await bundle('src/store.jsx');
const css = str('src/style.css') + str('src/admin.css') + str('src/studio.css');
let assets = {};
fs.mkdirSync('dist/client', {
  recursive: true
});
fs.mkdirSync('dist/server', {
  recursive: true
});
for (let k of fs.readdirSync('public').filter(k => k.endsWith('.webp'))) {
  assets[k] = 'data:image/webp;base64,' + fs.readFileSync('public/' + k).toString('base64');
  fs.copyFileSync('public/' + k, 'dist/client/' + k);
}
const html = preview => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lord of Customs | Polaroids & Notebooks</title><meta name="description" content="Design a music Polaroid or custom notebook. Add a music link, preview your cover and order in India."><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 46 38\'%3E%3Cpath d=\'M1 6l13 9L23 0l9 15L45 6l-6 23H7zM8 32h30l-1 4H9z\'/%3E%3C/svg%3E"><style>' + css + '</style></head><body><div id="root"></div><script>window.LOC_PREVIEW=' + preview + ';window.ART=' + JSON.stringify(preview ? assets : {}) + ';' + script.replace(/<\/script/gi, '<\\/script') + '</script></body></html>';
fs.writeFileSync('dist/client/index.html', html(false));
fs.mkdirSync('preview', {
  recursive: true
});
fs.writeFileSync('preview/Lord-of-Customs.html', html(true));
fs.rmSync('dist/Lord-of-Customs.html', {
  force: true
});
if (fs.existsSync('server/worker.js')) {
  fs.writeFileSync('dist/server/index.js', await bundle('server/worker.js', {
    format: 'esm',
    platform: 'browser'
  }));
}
const config = JSON.parse(str('wrangler.jsonc'));
if (config.main !== './server/worker.js' || config.assets?.run_worker_first !== true || !config.d1_databases?.some(x => x.binding === 'DB')) throw Error('Incorrect production Worker configuration');
if (!str('src/admin.jsx').includes('Admin password') || !str('server/worker.js').includes('env.ADMIN_PASSWORD')) throw Error('Outdated authentication source');
console.log('Verified production backend, D1 binding and password login.');
console.log('Source revision:', process.env.WORKERS_CI_COMMIT_SHA || 'not supplied');
console.log('Built the storefront and offline preview.');
