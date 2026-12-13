/** One viewer for every ContentImage; plain links remain usable without JavaScript. */
export function initImageViewer(document: Document, window: Window): () => void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-image-viewer]');
  const closeButton = dialog?.querySelector<HTMLButtonElement>('[data-image-viewer-close]');
  const stage = dialog?.querySelector<HTMLElement>('[data-image-viewer-stage]');
  const caption = dialog?.querySelector<HTMLElement>('[data-image-viewer-caption]');
  const error = dialog?.querySelector<HTMLElement>('[data-image-viewer-error]');
  const zoomButton = dialog?.querySelector<HTMLButtonElement>('[data-image-viewer-zoom]');
  if (
    !dialog ||
    !closeButton ||
    !stage ||
    !caption ||
    !error ||
    !zoomButton ||
    typeof dialog.showModal !== 'function'
  )
    return () => {};
  const viewer = dialog;
  const closeControl = closeButton;
  const zoomControl = zoomButton;
  const canvas = stage;
  const captionText = caption;
  const errorText = error;
  const image = document.createElement('img');
  image.decoding = 'async';
  stage.append(image);
  let opener: HTMLAnchorElement | undefined;
  let previousStyle: string | null = null;
  let position = { left: 0, top: 0 };

  function restore() {
    if (!opener) return;
    if (previousStyle === null) document.body.removeAttribute('style');
    else document.body.setAttribute('style', previousStyle);
    window.scrollTo({ ...position, behavior: 'instant' });
    if (opener.isConnected) opener.focus({ preventScroll: true });
    opener = undefined;
    image.removeAttribute('src');
    image.alt = '';
    captionText.textContent = '';
    errorText.hidden = true;
    canvas.removeAttribute('aria-busy');
    canvas.classList.remove('is-zoomed');
    zoomControl.setAttribute('aria-pressed', 'false');
    zoomControl.textContent = zoomControl.dataset.zoomLabel ?? '';
  }

  function open(event: MouseEvent) {
    const trigger = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
      'a[data-image-zoom]',
    );
    if (
      !trigger ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      viewer.open
    )
      return;
    event.preventDefault();
    opener = trigger;
    position = { left: window.scrollX, top: window.scrollY };
    previousStyle = document.body.getAttribute('style');
    Object.assign(document.body.style, {
      position: 'fixed',
      top: `-${position.top}px`,
      left: `-${position.left}px`,
      width: '100%',
      overflow: 'hidden',
    });
    image.alt = trigger.querySelector('img')?.alt ?? trigger.getAttribute('aria-label') ?? '';
    captionText.textContent = trigger.dataset.imageCaption ?? image.alt;
    errorText.hidden = true;
    canvas.setAttribute('aria-busy', 'true');
    image.src = trigger.href;
    viewer.showModal();
    closeControl.focus({ preventScroll: true });
  }

  function zoom() {
    const expanded = canvas.classList.toggle('is-zoomed');
    zoomControl.setAttribute('aria-pressed', String(expanded));
    zoomControl.textContent = expanded
      ? (zoomControl.dataset.fitLabel ?? '')
      : (zoomControl.dataset.zoomLabel ?? '');
    canvas.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  }

  function close() {
    viewer.close();
  }
  function cancel(event: Event) {
    event.preventDefault();
    close();
  }
  function backdrop(event: MouseEvent) {
    if (event.target === dialog) close();
  }
  function loaded() {
    canvas.removeAttribute('aria-busy');
  }
  function failed() {
    if (!viewer.open) return;
    canvas.removeAttribute('aria-busy');
    errorText.textContent = viewer.dataset.errorMessage ?? '';
    errorText.hidden = false;
  }

  document.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  zoomButton.addEventListener('click', zoom);
  dialog.addEventListener('cancel', cancel);
  dialog.addEventListener('click', backdrop);
  dialog.addEventListener('close', restore);
  image.addEventListener('load', loaded);
  image.addEventListener('error', failed);

  return () => {
    if (viewer.open) viewer.close();
    restore();
    document.removeEventListener('click', open);
    closeControl.removeEventListener('click', close);
    zoomControl.removeEventListener('click', zoom);
    viewer.removeEventListener('cancel', cancel);
    viewer.removeEventListener('click', backdrop);
    viewer.removeEventListener('close', restore);
    image.removeEventListener('load', loaded);
    image.removeEventListener('error', failed);
    image.remove();
  };
}
