export function initCampaignVideo(): void {
  const video = document.querySelector<HTMLVideoElement>('[data-campaign-video]');
  const button = document.querySelector<HTMLButtonElement>('[data-campaign-toggle]');
  if (!video || !button) return;
  const desktop = matchMedia('(min-width: 1001px) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let failed = false;
  let ready = false;
  const variant = () => desktop.matches
    ? [video.dataset.desktopWebm, video.dataset.desktopMp4]
    : [video.dataset.mobileWebm, video.dataset.mobileMp4];
  function sync() {
    if (!video || !button) return;
    button.hidden = failed || !variant().some(Boolean);
    button.textContent = video.paused ? 'Reproduzir vídeo' : 'Pausar vídeo';
    button.setAttribute('aria-label', button.textContent + ' de campanha');
  }
  function reset() {
    if (!video) return;
    video.pause();
    video.classList.remove('is-playing');
    video.removeAttribute('src');
    video.replaceChildren();
    video.load();
    ready = false;
    failed = false;
    sync();
  }
  async function start() {
    if (!video || failed) return;
    if (!ready) {
      const [webm, mp4] = variant();
      for (const [url, type] of [[webm, 'video/webm'], [mp4, 'video/mp4']] as const) {
        if (!url) continue;
        const source = document.createElement('source');
        source.src = url;
        source.type = type;
        video.append(source);
      }
      if (!video.children.length) return;
      ready = true;
      video.load();
    }
    try { await video.play(); } catch { sync(); }
  }
  button.addEventListener('click', () => { if (video.paused) void start(); else video.pause(); });
  video.addEventListener('playing', () => { video.classList.add('is-playing'); sync(); });
  video.addEventListener('pause', () => { sync(); });
  video.addEventListener('error', () => { failed = true; video.classList.remove('is-playing'); sync(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  desktop.addEventListener('change', reset);
  reduced.addEventListener('change', event => { if (event.matches) video.pause(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => !entry.isIntersecting)) video.pause();
    }, { threshold: 0 });
    observer.observe(video);
  }
  sync();
  // Respect data saver and motion preferences. Mobile video always requires a click.
  if (desktop.matches && !reduced.matches && !connection?.saveData && !document.hidden && scrollY < 80 && !location.hash) void start();
}
