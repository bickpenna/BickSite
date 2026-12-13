const textSelector =
  'h1, h2, h3, p, dt, dd, li, .period-label, a.text-link, .section-link > .link-label, .project-chapters-label';
// These surfaces cover the graph paper; keep their existing typography and spacing.
const coveredSelector =
  '.paper-card, .portfolio-figure, .home-portrait, .project-visual, .project-story-details, .information-draft, .empty-projects, .category-tag, .tags, .social-links, .button, .is-current, .resume-document';

export function paperMetrics(leading: number, baseline: number, step: number) {
  if (![leading, baseline, step].every(Number.isFinite) || leading <= 0 || step <= 0) return null;
  const remainder = ((baseline % step) + step) % step;
  return {
    leading: Math.ceil(leading / step) * step,
    shift: remainder < 0.01 || step - remainder < 0.01 ? 0 : step - remainder,
  };
}

/** Align only exposed ink; boxes retain their layout while their text moves within reserved space. */
export function initPaperGrid(document: Document, window: Window): () => void {
  const main = document.querySelector('main');
  if (!main) return () => {};
  const elements = [...main.querySelectorAll<HTMLElement>(textSelector)].filter(
    (element) => !element.closest(coveredSelector) && !element.querySelector(textSelector),
  );
  const ruler = document.createElement('span');
  ruler.className = 'paper-grid-ruler';
  ruler.setAttribute('aria-hidden', 'true');
  document.body.append(ruler);
  const entries = elements.map((element) => {
    const probe = document.createElement('span');
    probe.className = 'paper-grid-probe';
    probe.setAttribute('aria-hidden', 'true');
    element.prepend(probe);
    return { element, probe };
  });
  let frame = 0;
  let disposed = false;

  function align() {
    frame = 0;
    // The image viewer temporarily fixes the body and changes scroll coordinates.
    if (document.body.style.position === 'fixed' || window.matchMedia('print').matches) return;
    const step = ruler.getBoundingClientRect().height;
    for (const { element } of entries) element.removeAttribute('data-paper-text');
    // Read the original responsive styles in one batch before changing layout.
    const styles = entries.map(({ element }) => {
      const style = window.getComputedStyle(element);
      return {
        metrics: paperMetrics(Number.parseFloat(style.lineHeight), 0, step),
        padding: style.paddingBottom,
      };
    });
    entries.forEach(({ element }, index) => {
      const style = styles[index]!;
      if (!style.metrics) return;
      element.style.setProperty('--paper-leading', `${style.metrics.leading}px`);
      element.style.setProperty('--paper-padding-end', style.padding);
      element.style.setProperty('--paper-shift', '0px');
      element.setAttribute('data-paper-text', '');
    });
    // Translation does not change flow, so every baseline can be read before any shift is written.
    const shifts = entries.map(({ probe }) =>
      probe.getClientRects().length
        ? (paperMetrics(step, probe.getBoundingClientRect().top + window.scrollY, step)?.shift ?? 0)
        : 0,
    );
    entries.forEach(({ element }, index) =>
      element.style.setProperty('--paper-shift', `${shifts[index]}px`),
    );
  }

  function schedule() {
    if (!disposed && !frame) frame = window.requestAnimationFrame(align);
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(main);
  observer.observe(document.documentElement);
  window.addEventListener('resize', schedule);
  window.addEventListener('afterprint', schedule);
  document.addEventListener('load', schedule, true);
  document.addEventListener('toggle', schedule, true);
  document.addEventListener('close', schedule, true);
  document.fonts.addEventListener('loadingdone', schedule);
  void document.fonts.ready.then(schedule);
  schedule();

  return () => {
    disposed = true;
    window.cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize', schedule);
    window.removeEventListener('afterprint', schedule);
    document.removeEventListener('load', schedule, true);
    document.removeEventListener('toggle', schedule, true);
    document.removeEventListener('close', schedule, true);
    document.fonts.removeEventListener('loadingdone', schedule);
    ruler.remove();
    for (const { element, probe } of entries) {
      probe.remove();
      element.removeAttribute('data-paper-text');
      for (const property of ['--paper-leading', '--paper-padding-end', '--paper-shift'])
        element.style.removeProperty(property);
    }
  };
}
