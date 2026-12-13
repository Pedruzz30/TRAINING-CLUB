/** Progressive enhancement: without JS, all approved cases remain readable. */
export function initResultsArchive(): void {
  const archive = document.querySelector<HTMLElement>('[data-results-archive]');
  if (!archive) return;
  const cases = Array.from(archive.querySelectorAll<HTMLElement>('[data-result-case]'));
  const controls = archive.querySelector<HTMLElement>('.results-controls');
  const previous = archive.querySelector<HTMLButtonElement>('[data-results-prev]');
  const next = archive.querySelector<HTMLButtonElement>('[data-results-next]');
  const status = archive.querySelector<HTMLElement>('[data-results-status]');
  if (cases.length < 2 || !controls || !previous || !next || !status) return;
  let index = 0;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let outgoing: HTMLImageElement | undefined;
  const clearTransition = () => {
    outgoing?.remove();
    outgoing = undefined;
    cases[index].removeAttribute('data-active');
  };
  const render = () => {
    cases.forEach((entry, position) => {
      entry.hidden = position !== index;
    });
    previous.disabled = index === 0;
    next.disabled = index === cases.length - 1;
    status.textContent = String(index + 1).padStart(2,'0') + ' / ' + String(cases.length).padStart(2,'0');
  };
  function select(position: number) {
    if (position < 0 || position >= cases.length) return;
    clearTransition();
    const oldPhoto = cases[index].querySelector<HTMLImageElement>('.result-image img');
    index = position;
    render();
    if (!motion.matches) return;

    cases[index].setAttribute('data-active', '');
    const frame = cases[index].querySelector('.result-image');
    if (frame && oldPhoto?.complete && oldPhoto.naturalWidth) {
      // Only the outgoing image remains as a silent, temporary visual layer.
      outgoing = document.createElement('img');
      outgoing.src = oldPhoto.currentSrc;
      outgoing.alt = '';
      outgoing.setAttribute('aria-hidden', 'true');
      outgoing.className = 'result-outgoing';
      frame.append(outgoing);
    }
  }
  previous.addEventListener('click', () => {
    select(index - 1);
    if (previous.disabled) next.focus();
  });
  next.addEventListener('click', () => {
    select(index + 1);
    if (next.disabled) previous.focus();
  });
  archive.addEventListener('animationend', event => {
    if (event.target === cases[index]) clearTransition();
  });
  motion.addEventListener('change', clearTransition);
  window.addEventListener('pagehide', clearTransition);
  render();
  controls.hidden = false;
}
