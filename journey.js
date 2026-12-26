(() => {
  const sections = [...document.querySelectorAll('.day-section')];
  const cards = [...document.querySelectorAll('.journey-card')];
  const index = document.getElementById('journal-controls');
  cards.forEach(card => {
    const frame = card.querySelector('.journey-image'), img = frame.querySelector('img');
    const fallback = document.createElement('span');
    fallback.className = 'image-placeholder'; fallback.textContent = '照片暂时无法显示'; fallback.hidden = true;
    frame.append(fallback);
    const failed = () => { img.hidden = true; fallback.hidden = false; };
    img.addEventListener('error', failed);
    img.addEventListener('load', () => { img.hidden = false; fallback.hidden = true; });
    if (img.complete && !img.naturalWidth) failed();
  });
  const scrollToElement = (el) => el.scrollIntoView({ behavior: 'instant', block: 'start' });

  function showDay(id, scroll = true) {
    const selected = sections.find(section => section.id === id);
    sections.forEach(section => { section.hidden = section !== selected; });
    cards.forEach(card => {
      if (selected && card.hash === '#' + id) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
    });
    document.querySelectorAll('.pnode').forEach(node => {
      const active = !!selected && node.dataset.day === id;
      const dot = node.querySelector('.dot');
      if (dot) {
        dot.classList.toggle('marker', active);
        dot.replaceChildren();
        if (active) {
          const icon = document.createElement('img');
          icon.className = 'pilgrim-img';
          icon.src = 'assets/pilgrim-badge.png';
          icon.alt = '';
          dot.append(icon);
        }
      }
      if (node.dataset.day === 'day-3') node.querySelector('.node-text').textContent = active ? '12/23 (Day 3)' : '12/23';
      node.classList.toggle('active', active);
      node.classList.toggle('done', !!selected && sections.findIndex(s => s.id === node.dataset.day) < sections.indexOf(selected) && sections.some(s => s.id === node.dataset.day));
      if (active) node.setAttribute('aria-current', 'step');
      else node.removeAttribute('aria-current');
    });
    const label = document.getElementById('progressLabel');
    const track = document.getElementById('trackWrap');
    if (label) label.textContent = selected ? '旅程進度：Day ' + (sections.indexOf(selected) + 1) : '旅程進度：每日旅程';
    if (track) track.style.setProperty('--progress', selected ? (sections.indexOf(selected) * 25) + '%' : '0%');
    window.dispatchEvent(new CustomEvent('journey:change', { detail: id }));
    if (scroll) {
      const target = selected || index;
      scrollToElement(target);
      if (selected) {
        const heading = selected.querySelector('h2');
        if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      } else {
        cards[0]?.focus({ preventScroll: true });
      }
    }
  }

  function navigate(id) {
    const hash = id || 'journal-controls';
    if (location.hash !== '#' + hash) history.pushState(null, '', '#' + hash);
    showDay(id);
  }
  window.showJournalIndex = () => showDay(null, false);
  window.navigateJournalDay = navigate;
  cards.forEach(card => card.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(card.hash.slice(1));
  }));
  document.querySelectorAll('.journey-back').forEach(button => button.addEventListener('click', () => navigate(null)));
  document.querySelectorAll('.pnode').forEach(node => {
    if (!sections.some(section => section.id === node.dataset.day)) {
      node.disabled = true;
      node.title = '尚無旅記';
      return;
    }
    node.addEventListener('click', () => navigate(node.dataset.day));
  });
  function syncHash() {
    const id = location.hash.slice(1);
    showDay(sections.some(section => section.id === id) ? id : null, false);
  }
  window.addEventListener('hashchange', syncHash);
  syncHash();

  const modal = document.getElementById('lightbox-modal');
  const image = document.getElementById('lightbox-img');
  const fallback = document.getElementById('lightbox-fallback');
  const close = modal.querySelector('button');
  const controls = document.createElement('div');
  controls.className = 'lightbox-controls';
  const prev = document.createElement('button'), next = document.createElement('button'), counter = document.createElement('span');
  prev.type = next.type = 'button'; prev.textContent = '← 上一张'; next.textContent = '下一张 →';
  controls.append(prev, counter, next);
  modal.querySelector('#lightbox-img').parentElement.after(controls);
  controls.hidden = true;
  let gallery = [], position = 0;
  let previousFocus = null;
  let previousOverflow = '';
  modal.hidden = true;
  window.openLightbox = (src, title, caption) => {
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    document.getElementById('lightbox-title').textContent = title || '旅途影像';
    document.getElementById('lightbox-caption').textContent = caption || '';
    fallback.style.display = 'none';
    image.style.display = 'block';
    image.alt = title || '旅途影像';
    image.src = src;
    modal.hidden = false;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    close.focus();
  };
  window.openPhotoGallery = (items, index) => {
    gallery = items; position = index;
    const item = gallery[position];
    window.openLightbox(item.src, item.title, item.caption || '');
    controls.hidden = gallery.length < 2;
    counter.textContent = (position + 1) + ' / ' + gallery.length;
  };
  function step(delta) {
    if (gallery.length < 2) return;
    position = (position + delta + gallery.length) % gallery.length;
    const item = gallery[position];
    image.style.display = 'block'; fallback.style.display = 'none';
    image.src = item.src; image.alt = item.title;
    document.getElementById('lightbox-title').textContent = item.title;
    document.getElementById('lightbox-caption').textContent = item.caption || '';
    counter.textContent = (position + 1) + ' / ' + gallery.length;
  }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  window.closeLightbox = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = previousOverflow;
    gallery = []; controls.hidden = true;
    previousFocus?.focus({ preventScroll: true });
  };
  document.addEventListener('keydown', event => {
    if (modal.hidden) return;
    if (event.key === 'Escape') window.closeLightbox();
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'Tab') {
      const focusable = controls.hidden ? [close] : [close, prev, next];
      const index = focusable.indexOf(document.activeElement);
      if ((event.shiftKey && index <= 0) || (!event.shiftKey && index === focusable.length - 1)) {
        event.preventDefault(); focusable[event.shiftKey ? focusable.length - 1 : 0].focus();
      }
    }
  });
  document.querySelectorAll('.archive-photo').forEach(button => {
    button.addEventListener('click', () => {
      const all = [...document.querySelectorAll('.archive-photo')];
      window.openPhotoGallery(all.map(b => ({src:b.dataset.src, title:b.dataset.title, caption:'原始旅途照片'})), all.indexOf(button));
    });
  });

  // Make the original illustration and map controls usable from a keyboard.
  document.querySelectorAll('.day-section [onclick*="openLightbox"]').forEach(control => {
    control.tabIndex = 0;
    control.setAttribute('role', 'button');
    control.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        control.click();
      }
    });
  });
})();
