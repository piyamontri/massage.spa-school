/* Synapse Folio choreography adapted from Kedhareswer Naidu’s MIT-licensed template.
MIT License

Copyright (c) 2026 Kedhareswer Naidu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// Homepage adaptation of the Synapse Folio intro choreography.
const stageSelector = '.academy-home .home-hero__frame';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stylesheet = document.createElement('link');
stylesheet.rel = 'stylesheet';
stylesheet.href = new URL('home-synapse-intro.css', import.meta.url).href;

let mounted;
let played = false;

// Synapse Folio's cursor travel timing and nearest-edge exit.
function travel(d) {
  return 0.24 + 0.14 * Math.log2(1 + Math.max(0, d) / 60);
}

function exitPoint(p, w, h) {
  const d = [p.x, w - p.x, p.y, h - p.y];
  const m = d.indexOf(Math.min(...d));
  if (m === 0) return { x: -70, y: p.y };
  if (m === 1) return { x: w + 70, y: p.y };
  if (m === 2) return { x: p.x, y: -70 };
  return { x: p.x, y: h + 70 };
}

function relativeRect(el, stage) {
  const rect = el.getBoundingClientRect();
  return { x: rect.left - stage.left, y: rect.top - stage.top, w: rect.width, h: rect.height };
}

function position(el, rect) {
  el.style.cssText = `left:${rect.x}px;top:${rect.y}px;width:${rect.w}px;height:${rect.h}px`;
}

function mount(stage) {
  const heading = stage.querySelector('#home-heading');
  const image = stage.querySelector('.home-hero__media');
  if (!heading || !image) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'synapse-motion-button';
  let running;

  function setControl(isPlaying) {
    const label = isPlaying ? 'ข้ามแอนิเมชัน' : 'เล่นแอนิเมชันหน้าแรกอีกครั้ง';
    button.dataset.playing = String(isPlaying);
    button.title = label;
    button.setAttribute('aria-label', label);
    button.hidden = motion.matches;
  }

  function stop() {
    if (!running) return;
    const finished = running;
    running = undefined;
    finished.layer.remove();
    for (const item of finished.animations) item.cancel();
    setControl(false);
  }

  function play() {
    if (motion.matches || running || !stage.isConnected) return;
    const canvas = stage.getBoundingClientRect();
    if (canvas.width < 1 || canvas.height < 1) return;

    const title = relativeRect(heading, canvas);
    const photo = relativeRect(image, canvas);
    const desktop = photo.w < canvas.width - 2;
    const second = desktop
      ? { x: photo.x + photo.w, y: 0, w: canvas.width - photo.w, h: canvas.height }
      : { x: 0, y: photo.h, w: canvas.width, h: Math.max(0, canvas.height - photo.h) };
    const layer = document.createElement('div');
    layer.className = 'synapse-motion-layer';
    layer.setAttribute('aria-hidden', 'true');
    stage.append(layer);

    const run = { layer, animations: [] };
    running = run;
    setControl(true);

    function animate(el, frames, timing) {
      const a = el.animate(frames, { fill: 'both', easing: 'cubic-bezier(.24,.76,.29,.97)', ...timing });
      run.animations.push(a);
    }

    animate(layer, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .78 }, { opacity: 0 }], { duration: 1880 });
    animate(heading, [{ opacity: .22, transform: 'translateY(.45rem)' }, { opacity: 1, transform: 'none' }], { delay: 200, duration: 530 });
    animate(image, [{ opacity: .45 }, { opacity: 1 }], { duration: 790 });

    const sweep = document.createElement('span');
    sweep.className = 'synapse-motion-sweep';
    position(sweep, second);
    layer.append(sweep);
    animate(sweep, [{ opacity: .62, clipPath: 'inset(0 0 0 0)' }, { opacity: 0, clipPath: 'inset(0 0 0 100%)' }], { delay: 190, duration: 820 });

    const targets = [
      {
        rect: { x: Math.max(5, title.x - 10), y: title.y - 7, w: title.w + 15, h: title.h + 14 },
        start: { x: -24, y: title.y + 32 },
        delay: 30,
      },
      {
        rect: desktop
          ? { x: second.x + 12, y: second.h * .22, w: Math.max(100, second.w * .7), h: second.h * .5 }
          : { x: 16, y: photo.h * .53, w: photo.w * .73, h: photo.h * .34 },
        start: { x: canvas.width + 19, y: Math.min(second.y + Math.max(110, second.h * .35), canvas.height * .68) },
        delay: 170,
      },
    ];
    for (const { rect, start, delay } of targets) {
      const frame = document.createElement('span');
      frame.className = 'synapse-motion-selection';
      position(frame, rect);
      const cursor = document.createElement('span');
      cursor.className = 'synapse-motion-cursor';
      layer.append(frame, cursor);

      const target = { x: rect.x + rect.w, y: rect.y + rect.h };
      const end = exitPoint(target, canvas.width, canvas.height);
      const arrive = Math.min(600, travel(Math.hypot(target.x - start.x, target.y - start.y)) * 780);
      const translate = p => `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`;

      animate(cursor, [
        { transform: translate(start), opacity: 0 },
        { transform: translate({ x: rect.x, y: rect.y }), opacity: 1, offset: .31 },
        { transform: translate(target), opacity: 1, offset: .72 },
        { transform: translate(end), opacity: 0 },
      ], { delay, duration: arrive + 810 });
      animate(frame, [
        { opacity: 0, clipPath: 'inset(0 100% 100% 0)' },
        { opacity: 1, clipPath: 'inset(0 0 0 0)', offset: .63 },
        { opacity: 0, clipPath: 'inset(0 0 0 0)' },
      ], { delay: delay + arrive * .6, duration: 760 });
    }

    Promise.allSettled(run.animations.map(item => item.finished)).then(() => {
      if (running === run) stop();
    });
  }

  function skipForKeyboard(event) {
    if (event.target !== button) stop();
  }

  function syncMotion() {
    if (motion.matches) stop();
    setControl(Boolean(running));
  }

  button.addEventListener('click', () => running ? stop() : play());
  stage.addEventListener('focusin', skipForKeyboard);
  window.addEventListener('resize', stop);
  motion.addEventListener('change', syncMotion);
  setControl(false);
  stage.append(button);

  if (!played) {
    played = true;
    if (document.visibilityState !== 'hidden' && stage.getBoundingClientRect().bottom > 0
      && stage.getBoundingClientRect().top < window.innerHeight) play();
  }

  return {
    stage,
    destroy() {
      stop();
      button.remove();
      stage.removeEventListener('focusin', skipForKeyboard);
      window.removeEventListener('resize', stop);
      motion.removeEventListener('change', syncMotion);
    },
  };
}

function syncHomepage() {
  const stage = document.querySelector(stageSelector);
  if (mounted?.stage === stage) return;
  mounted?.destroy();
  mounted = stage ? mount(stage) : undefined;
}

stylesheet.addEventListener('load', () => {
  syncHomepage();
  new MutationObserver(syncHomepage).observe(document.body, { childList: true, subtree: true });
}, { once: true });

if (document.documentElement.hasAttribute('data-piyamontri-color-mode')) {
  document.head.append(stylesheet);
} else {
  const ready = new MutationObserver(() => {
    if (!document.documentElement.hasAttribute('data-piyamontri-color-mode')) return;
    ready.disconnect();
    document.head.append(stylesheet);
  });
  ready.observe(document.documentElement, { attributes: true, attributeFilter: ['data-piyamontri-color-mode'] });
}
