(() => {
  const track = document.getElementById('galleryTrack');
  if (!track || track.children.length < 2) return;

  // Duplica los nodos en ejecución (no los archivos) para conseguir un bucle continuo.
  const originals = Array.from(track.children);
  originals.forEach((image) => {
    const clone = image.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.alt = '';
    track.appendChild(clone);
  });

  let position = 0;
  let step = 0;
  let timer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function measureStep() {
    const first = track.children[0];
    const second = track.children[1];
    if (!first || !second) return;
    step = second.offsetLeft - first.offsetLeft;
  }

  function advance() {
    if (!step) measureStep();
    if (!step) return;
    position += step;
    track.style.transition = 'transform 550ms ease-in-out';
    track.style.transform = `translateX(${-position}px)`;

    // Al terminar la primera serie, vuelve al inicio sin salto visible.
    if (position >= step * originals.length) {
      window.setTimeout(() => {
        track.style.transition = 'none';
        position = 0;
        track.style.transform = 'translateX(0)';
      }, 570);
    }
  }

  function start() {
    if (reducedMotion || timer) return;
    measureStep();
    timer = window.setInterval(advance, 2000);
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }

  window.addEventListener('resize', () => {
    stop();
    track.style.transition = 'none';
    position = 0;
    track.style.transform = 'translateX(0)';
    measureStep();
    start();
  });

  // Pausa mientras la pestaña no está visible para evitar acumulación de movimiento.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  measureStep();
  start();
})();
