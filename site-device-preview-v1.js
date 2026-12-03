const viewports = {
  desktop: { width: 1280, label: 'มุมมองแล็ปท็อป' },
  mobile: { width: 390, label: 'มุมมองโทรศัพท์' },
};

const desktopIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/><path d="M2 19.5h20"/></svg>';
const mobileIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>';
const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

function previewURL(mode) {
  const url = new URL(location.href);
  url.searchParams.set('device-preview', mode);
  return url.href;
}

export function openDevicePreview(initialMode, trigger) {
  if (!Object.hasOwn(viewports, initialMode) || document.querySelector('.device-preview-modal[open]')) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'device-preview-modal';
  dialog.setAttribute('aria-labelledby', 'device-preview-heading');
  dialog.innerHTML = `
    <header class="device-preview-toolbar">
      <h2 id="device-preview-heading">มุมมองตัวอย่าง</h2>
      <div class="device-preview-controls" role="group" aria-label="ขนาดมุมมอง">
        <button type="button" data-view="desktop" aria-label="มุมมองแล็ปท็อป" title="มุมมองแล็ปท็อป">${desktopIcon}</button>
        <button type="button" data-view="mobile" aria-label="มุมมองโทรศัพท์" title="มุมมองโทรศัพท์">${mobileIcon}</button>
        <button type="button" data-close aria-label="ปิดมุมมองตัวอย่าง" title="ปิดมุมมองตัวอย่าง">${closeIcon}</button>
      </div>
    </header>
    <div class="device-preview-viewport">
      <div class="device-preview-frame-wrap"><iframe class="device-preview-frame"></iframe></div>
    </div>`;

  const viewport = dialog.querySelector('.device-preview-viewport');
  const wrapper = dialog.querySelector('.device-preview-frame-wrap');
  const frame = dialog.querySelector('iframe');
  const controls = [...dialog.querySelectorAll('[data-view]')];
  const close = dialog.querySelector('[data-close]');
  let mode;

  function fit() {
    if (!mode || !viewport.clientWidth || !viewport.clientHeight) return;
    const width = viewports[mode].width;
    const availableWidth = Math.max(1, viewport.clientWidth - 16);
    const availableHeight = Math.max(1, viewport.clientHeight - 16);
    const scale = Math.min(1, availableWidth / width);
    wrapper.style.width = `${width * scale}px`;
    wrapper.style.height = `${availableHeight}px`;
    frame.style.width = `${width}px`;
    frame.style.height = `${Math.ceil(availableHeight / scale)}px`;
    frame.style.transform = `scale(${scale})`;
  }

  function update(next) {
    if (next === mode) return;
    const firstView = !mode;
    mode = next;
    dialog.dataset.view = mode;
    frame.title = `ตัวอย่างเว็บไซต์ใน${viewports[mode].label}`;
    for (const control of controls) control.setAttribute('aria-pressed', String(control.dataset.view === mode));
    fit();
    if (firstView) frame.src = previewURL(mode);
  }

  for (const control of controls) control.addEventListener('click', () => update(control.dataset.view));
  close.addEventListener('click', () => dialog.close());
  frame.addEventListener('load', () => {
    try {
      frame.contentDocument?.addEventListener('keydown', event => {
        if (event.key === 'Escape') dialog.close();
      });
    } catch {
      // Moving to an external site does not prevent the toolbar from closing.
    }
  });

  const observer = new ResizeObserver(fit);
  dialog.addEventListener('close', () => {
    observer.disconnect();
    dialog.remove();
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  }, { once: true });

  document.body.append(dialog);
  dialog.showModal();
  update(initialMode);
  observer.observe(viewport);
  close.focus();
}
