/* An illustrative routing study with synthetic coordinates, not operational route data. */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const points = [
    [96, 204], [176, 82], [241, 142], [184, 267], [267, 322],
    [305, 68], [338, 203], [391, 123], [427, 296], [489, 57],
    [511, 192], [526, 340], [586, 128], [642, 74], [664, 257],
    [603, 328], [704, 173], [294, 251], [446, 228], [367, 334], [576, 244],
  ].map(([x, y]) => Object.freeze({ x, y }));
  const distances = points.map(a => points.map(b => Math.hypot(a.x - b.x, a.y - b.y)));
  const before = [0, 3, 1, 5, 2, 6, 7, 9, 13, 16, 12, 14, 15, 11, 8, 19, 4, 17, 18, 10, 20, 0];
  const lengthOf = tour => tour.slice(1).reduce((sum, point, i) => sum + distances[tour[i]][point], 0);

  function nearestNeighbour() {
    const unvisited = new Set(points.map((_, index) => index).slice(1));
    const tour = [0];
    while (unvisited.size) {
      const current = tour[tour.length - 1];
      let next = -1;
      for (const candidate of unvisited) {
        if (next === -1 || distances[current][candidate] < distances[current][next]) next = candidate;
      }
      tour.push(next);
      unvisited.delete(next);
    }
    tour.push(0);
    return tour;
  }

  function twoOpt(tour) {
    const result = [...tour];
    for (let pass = 0; pass < points.length * points.length; pass += 1) {
      let improvement = -1e-9;
      let first = -1;
      let last = -1;
      for (let i = 1; i < result.length - 2; i += 1) {
        for (let j = i + 1; j < result.length - 1; j += 1) {
          const a = result[i - 1], b = result[i], c = result[j], d = result[j + 1];
          const difference = distances[a][c] + distances[b][d] - distances[a][b] - distances[c][d];
          if (difference < improvement) {
            improvement = difference;
            first = i;
            last = j;
          }
        }
      }
      if (first < 0) break;
      const reversed = result.slice(first, last + 1).reverse();
      result.splice(first, reversed.length, ...reversed);
    }
    return result;
  }

  const candidates = [twoOpt(nearestNeighbour()), twoOpt(before), before];
  const after = candidates.reduce((best, tour) => lengthOf(tour) < lengthOf(best) ? tour : best);
  const beforeLength = lengthOf(before);
  const afterLength = lengthOf(after);
  const improvement = (1 - afterLength / beforeLength) * 100;
  let publicSetMode = () => {};
  let mode = 'before';
  let ready = false;

  window.KeremRouteLab = Object.freeze({
    points: Object.freeze(points),
    before: Object.freeze(before),
    after: Object.freeze(after),
    beforeLength,
    afterLength,
    improvement,
    algorithm: 'Nearest-neighbour initialization and 2-opt improvement',
    get mode() { return mode; },
    get ready() { return ready; },
    setMode(next) { publicSetMode(next); },
  });

  function start() {
    const svg = document.getElementById('route-map');
    if (!svg) return;
    ready = true;
    const beforeButton = document.getElementById('route-before');
    const afterButton = document.getElementById('route-after');
    const distanceOutput = document.getElementById('route-distance');
    const changeOutput = document.getElementById('route-change');
    const status = document.getElementById('route-status');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animation = 0;
    let animationToken = 0;
    let hasInteracted = false;
    let current = before.map(index => ({ ...points[index] }));

    function element(name, attributes = {}, text) {
      const node = document.createElementNS(SVG_NS, name);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
      if (text !== undefined) node.textContent = text;
      return node;
    }
    function language() {
      return window.KeremPortfolio?.getLanguage?.() === 'tr' ? 'tr' : 'en';
    }
    function t(key, values, english, turkish) {
      const translated = window.KeremPortfolio?.t?.(key, values);
      const source = typeof translated === 'string' && translated !== key ? translated : language() === 'tr' ? turkish : english;
      return String(source).replace(/\{([a-zA-Z][\w]*)\}/g, (match, name) => Object.hasOwn(values, name) ? values[name] : match);
    }
    function pathFor(coordinates) {
      return coordinates.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
    }

    let title = svg.querySelector('#route-map-title');
    if (!title) {
      title = element('title', { id: 'route-map-title' });
      svg.append(title);
    }
    let description = svg.querySelector('#route-map-desc');
    if (!description) {
      description = element('desc', { id: 'route-map-desc' });
      svg.append(description);
    }
    svg.setAttribute('viewBox', '0 0 760 400');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-labelledby', 'route-map-title route-map-desc');

    const drawing = element('g', { 'data-route-drawing': '', 'aria-hidden': 'true' });
    const grid = element('g', { stroke: '#dde5ef', 'stroke-width': .7, opacity: .75 });
    for (let x = 38; x <= 722; x += 38) {
      for (let y = 38; y <= 362; y += 38) {
        grid.append(element('path', { d: `M${x - 2},${y}h4M${x},${y - 2}v4` }));
      }
    }
    drawing.append(grid);
    drawing.append(element('path', {
      d: 'M150 31C223 11 257 43 326 29S449 17 512 34S629 31 711 51M42 350C112 328 162 365 231 347S356 365 430 347S577 365 687 349',
      fill: 'none', stroke: '#e4eaf2', 'stroke-width': 1, opacity: .7,
    }));
    const ghost = element('path', {
      d: pathFor(before.map(index => points[index])), fill: 'none', stroke: '#8b9aae',
      'stroke-width': 1.5, 'stroke-dasharray': '4 6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0,
    });
    const route = element('path', {
      d: pathFor(current), fill: 'none', stroke: '#63809f', 'stroke-width': 2.5,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      'vector-effect': 'non-scaling-stroke', 'data-route-path': '',
    });
    drawing.append(ghost, route);
    for (let i = 1; i < points.length; i += 1) {
      const point = points[i];
      drawing.append(element('circle', { cx: point.x, cy: point.y, r: 7.3, fill: '#ffffff', stroke: '#e5ebf2', 'stroke-width': 1 }));
      drawing.append(element('circle', { cx: point.x, cy: point.y, r: 3.7, fill: '#0066cc' }));
    }
    const depot = points[0];
    drawing.append(element('rect', { x: depot.x - 15, y: depot.y - 15, width: 30, height: 30, rx: 9, fill: '#1d1d1f', stroke: '#ffffff', 'stroke-width': 3 }));
    drawing.append(element('path', { d: `M${depot.x - 5},${depot.y + 4}v-8h4.5c4 0 5.5 8 0 8h-4.5`, fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    const depotLabel = element('text', { x: depot.x, y: depot.y + 35, 'text-anchor': 'middle', fill: '#59636f', 'font-size': 14, 'font-family': '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', 'font-weight': 500 });
    drawing.append(depotLabel);
    svg.append(drawing);

    function refreshText(announce = false) {
      const locale = language() === 'tr' ? 'tr-TR' : 'en-US';
      const distance = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(mode === 'after' ? afterLength : beforeLength);
      const percent = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(improvement);
      const values = { distance, percent, count: points.length - 1 };
      if (distanceOutput) {
        distanceOutput.textContent = t('route.distanceValue', values, '{distance} relative units', '{distance} göreli birim');
        distanceOutput.dataset.value = String(mode === 'after' ? afterLength : beforeLength);
      }
      if (changeOutput) {
        changeOutput.textContent = mode === 'after'
          ? t('route.improved', values, '{percent}% shorter in this illustration', 'Bu örnekte %{percent} daha kısa')
          : t('route.original', values, 'Original visit order', 'İlk ziyaret sırası');
        changeOutput.dataset.mode = mode;
      }
      if (beforeButton && !beforeButton.hasAttribute('data-i18n')) beforeButton.textContent = t('route.before', values, 'Initial route', 'İlk rota');
      if (afterButton && !afterButton.hasAttribute('data-i18n')) afterButton.textContent = t('route.after', values, 'Improve route', 'Rotayı iyileştir');
      title.textContent = t('route.mapTitle', values, 'An illustrative routing problem', 'Örnek bir rotalama problemi');
      description.textContent = mode === 'after'
        ? t('route.mapDescImproved', values, 'A shorter closed route visiting {count} sample stops and returning to the depot. Synthetic coordinates; distance is measured in relative units.', '{count} örnek noktayı ziyaret edip depoya dönen daha kısa bir rota. Koordinatlar örnektir; mesafe göreli birimlerle ölçülür.')
        : t('route.mapDescOriginal', values, 'An initial closed route visiting {count} sample stops and returning to the depot. Choose Improve route to compare a shorter visit order. Synthetic coordinates; distance is measured in relative units.', '{count} örnek noktayı ziyaret edip depoya dönen ilk rota. Daha kısa bir ziyaret sırasını karşılaştırmak için Rotayı iyileştir’i seçin. Koordinatlar örnektir; mesafe göreli birimlerle ölçülür.');
      depotLabel.textContent = t('route.depot', values, 'Depot', 'Depo');
      if (status && announce) status.textContent = mode === 'after'
        ? t('route.statusImproved', values, 'Improved route selected. {distance} relative units, {percent}% shorter in this illustration. All {count} sample stops are still visited.', 'İyileştirilmiş rota seçildi. {distance} göreli birim; bu örnekte %{percent} daha kısa. {count} örnek noktanın tamamı ziyaret ediliyor.')
        : t('route.statusOriginal', values, 'Initial route selected. {count} sample stops, {distance} relative units.', 'İlk rota seçildi. {count} örnek nokta, {distance} göreli birim.');
    }

    function draw(next, animate) {
      animationToken += 1;
      const token = animationToken;
      if (animation) window.cancelAnimationFrame(animation);
      animation = 0;
      const target = next.map(index => points[index]);
      if (!animate || motion.matches) {
        current = target.map(point => ({ ...point }));
        route.setAttribute('d', pathFor(current));
        return;
      }
      const origin = current.map(point => ({ ...point }));
      const startTime = performance.now();
      function frame(time) {
        if (token !== animationToken) return;
        const progress = Math.min(1, Math.max(0, (time - startTime) / 550));
        const eased = 1 - Math.pow(1 - progress, 3);
        current = target.map((point, index) => ({
          x: origin[index].x + (point.x - origin[index].x) * eased,
          y: origin[index].y + (point.y - origin[index].y) * eased,
        }));
        route.setAttribute('d', pathFor(current));
        animation = progress < 1 ? window.requestAnimationFrame(frame) : 0;
      }
      animation = window.requestAnimationFrame(frame);
    }
    function setMode(next) {
      if (next !== 'before' && next !== 'after') return;
      const changed = mode !== next;
      mode = next;
      hasInteracted = true;
      beforeButton?.setAttribute('aria-pressed', String(mode === 'before'));
      afterButton?.setAttribute('aria-pressed', String(mode === 'after'));
      ghost.setAttribute('opacity', mode === 'after' ? '.35' : '0');
      route.setAttribute('stroke', mode === 'after' ? '#0066cc' : '#63809f');
      route.setAttribute('stroke-width', mode === 'after' ? '3' : '2.5');
      if (changed) draw(mode === 'after' ? after : before, true);
      refreshText(true);
    }
    publicSetMode = setMode;
    beforeButton?.addEventListener('click', () => setMode('before'));
    afterButton?.addEventListener('click', () => setMode('after'));
    document.addEventListener('portfolio:languagechange', () => refreshText(hasInteracted));
    const motionChanged = () => { if (motion.matches) draw(mode === 'after' ? after : before, false); };
    if (motion.addEventListener) motion.addEventListener('change', motionChanged);
    else motion.addListener(motionChanged);
    document.addEventListener('visibilitychange', () => { if (document.hidden) draw(mode === 'after' ? after : before, false); });
    beforeButton?.setAttribute('aria-pressed', 'true');
    afterButton?.setAttribute('aria-pressed', 'false');
    refreshText();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
