// 짓기: npm install 뒤에 npm run build. 한 단계 위의 index.html 과 sim.js 를 새로 만든다
import { build } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, process.argv[2] || '..');
await build({ root: here, configFile: false, logLevel: 'error', build: { outDir: path.join(here, 'dist'), emptyOutDir: true, target: 'es2020', lib: { entry: path.join(here, 'src/main.js'), formats: ['iife'], name: 'uldolmok', fileName: () => 'sim.js' } } });
fs.mkdirSync(out, { recursive: true }); fs.copyFileSync(path.join(here, 'dist/sim.js'), path.join(out, 'sim.js')); fs.copyFileSync(path.join(here, 'index.src.html'), path.join(out, 'index.html'));
if (path.resolve(out) !== here) fs.copyFileSync(path.join(here, 'LICENSE-three.txt'), path.join(out, 'LICENSE-three.txt')); console.log('지음:', out);
