// node render.js out.mp4 [fps]   |   node render.js --still dir t1 t2 ...
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
(async () => {
  const b = await chromium.launch(), open = async () => { const p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto('file://' + path.join(__dirname, 'index.html') + '#r'); await p.evaluate(() => Promise.all(['500 20px "JetBrains Mono"', '700 20px "JetBrains Mono"', '900 20px Inter'].map(f => document.fonts.load(f)))); return p; };
  const shot = async (p, t) => Buffer.from(await p.evaluate(t => { draw(t); return c.toDataURL('image/jpeg', .95).split(',')[1]; }, t), 'base64');
  const a = process.argv.slice(2);
  if (a[0] == '--still') { const p = await open(); console.log(await p.evaluate(() => [DURATION, CUTS])); for (const t of a.slice(2)) fs.writeFileSync(`${a[1]}/s${(+t).toFixed(2).padStart(5, '0')}.jpg`, await shot(p, +t)); return b.close(); }
  const fps = +(a[1] || 60), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-')), wav = path.join(dir, 'a.wav'), ps = await Promise.all([0, 1, 2, 3].map(open)), dur = await ps[0].evaluate(() => DURATION), N = Math.round(dur * fps); let i = 0;
  await Promise.all(ps.map(async p => { while (i < N) { const k = i++; fs.writeFileSync(`${dir}/${String(k).padStart(5, '0')}.jpg`, await shot(p, k / fps)); } }));
  await b.close(); execFileSync('python3', [path.join(__dirname, 'audio.py'), wav]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', fps, '-i', `${dir}/%05d.jpg`, '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '24M', '-bufsize', '30M', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', a[0]]);
  fs.rmSync(dir, { recursive: true }); console.log(a[0], N, 'frames');
})();
