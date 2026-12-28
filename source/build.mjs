// 짓기: npm install 뒤에 npm run build. 한 단계 위의 index.html, story.html 과 그 옆의 js 파일들을 새로 만든다
import { build } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, process.argv[2] || '..'); fs.mkdirSync(out, { recursive: true });
const copy = (a, b = path.basename(a)) => fs.copyFileSync(path.join(here, a), path.join(out, b));
// sim.js 는 해전 화면, story.js 는 「이야기가 된 바다」. src 의 배와 바다를 함께 쓴다
for (const [entry, name, file] of [['main', 'uldolmok', 'sim.js'], ['story', 'badaStory', 'story.js']]) {
  await build({ root: here, configFile: false, logLevel: 'error', build: { outDir: path.join(here, 'dist'), emptyOutDir: true, target: 'es2020', lib: { entry: path.join(here, 'src', entry + '.js'), formats: ['iife'], name, fileName: () => file } } }); copy('dist/' + file);
}
// pages 는 사료실, 근거 보기, 탐구하기, 방법과 검증의 글과 화면. 그대로 옮긴다
for (const f of fs.readdirSync(path.join(here, 'pages'))) copy('pages/' + f);
copy('index.src.html', 'index.html'); copy('story.src.html', 'story.html'); if (out !== here) copy('LICENSE-three.txt'); console.log('지음:', out);
