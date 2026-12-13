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
  const render = (animate: boolean) => {
    cases.forEach((entry, position) => {
      entry.hidden = position !== index;
      entry.toggleAttribute('data-active', animate && position === index);
    });
    previous.disabled = index === 0;
    next.disabled = index === cases.length - 1;
    status.textContent = String(index + 1).padStart(2,'0') + ' / ' + String(cases.length).padStart(2,'0');
  };
  previous.addEventListener('click', () => {
    if (index > 0) { index--; render(true); if (previous.disabled) next.focus(); }
  });
  next.addEventListener('click', () => {
    if (index < cases.length - 1) { index++; render(true); if (next.disabled) previous.focus(); }
  });
  render(false);
  controls.hidden = false;
}
