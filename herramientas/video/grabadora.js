// Graba la página con el screencast de Chrome (JPEG de alta calidad + marcas de tiempo)
const fs = require('fs'); const path = require('path');
module.exports = async function startRecording(page, dir) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = []; let n = 0; const writes = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const f = path.join(dir, `f${String(n++).padStart(6, '0')}.jpg`);
    frames.push({ f, t: metadata.timestamp });
    writes.push(fs.promises.writeFile(f, Buffer.from(data, 'base64')));
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  const marks = [];
  return {
    mark(name) { marks.push({ name, t: Date.now() / 1000 }); },
    async stop() {
      await cdp.send('Page.stopScreencast'); await Promise.all(writes);
      fs.writeFileSync(path.join(dir, 'frames.json'), JSON.stringify({ t0, frames, marks }));
      return { frames: frames.length, dur: frames.length ? frames[frames.length - 1].t - frames[0].t : 0 };
    },
  };
};
