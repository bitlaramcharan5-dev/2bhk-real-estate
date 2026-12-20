(() => {
  const video = document.querySelector('#tour-video');
  const toggle = document.querySelector('#play-toggle');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updatePlayback() {
    const playing = !video.paused && !video.ended;
    toggle.querySelector('.play-icon').textContent = playing ? 'Ⅱ' : '▶';
    toggle.querySelector('.play-text').textContent = playing ? 'Pause film' : 'Play film';
    toggle.setAttribute('aria-label', playing ? 'Pause tour video' : 'Play tour video');
  }
  function playFilm() {
    video.muted = true;
    const attempt = video.play();
    if (attempt) attempt.catch(updatePlayback);
  }
  video.addEventListener('play', updatePlayback);
  video.addEventListener('pause', updatePlayback);
  video.addEventListener('ended', updatePlayback);
  video.addEventListener('error', () => {
    toggle.disabled = true;
    toggle.querySelector('.play-text').textContent = 'Film unavailable';
    toggle.setAttribute('aria-label', 'Tour video unavailable');
  });
  toggle.addEventListener('click', () => video.paused ? playFilm() : video.pause());
  motion.addEventListener('change', event => event.matches ? video.pause() : playFilm());
  if (!motion.matches) playFilm();

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  const links = [...nav.querySelectorAll('a')];
  function setCurrent(hash) {
    links.forEach(link => {
      const current = link.getAttribute('href') === hash;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  links.forEach(link => link.addEventListener('click', () => { setCurrent(link.hash); closeMenu(); }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', event => { if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setCurrent('#' + entry.target.id); });
    }, { rootMargin: '-35% 0px -35% 0px' });
    document.querySelectorAll('#tour, #walkthrough, #floor-plan').forEach(section => observer.observe(section));
  }

  const walkthrough = document.querySelector('#walkthrough-video');
  const chapters = [...document.querySelectorAll('.chapter-button')];
  function updateChapter() {
    const time = walkthrough.currentTime;
    let current = chapters[0];
    chapters.forEach(chapter => { if (time >= Number(chapter.dataset.time)) current = chapter; });
    chapters.forEach(chapter => {
      chapter.classList.toggle('current', chapter === current);
      if (chapter === current) chapter.setAttribute('aria-current', 'true');
      else chapter.removeAttribute('aria-current');
    });
  }
  chapters.forEach(chapter => chapter.addEventListener('click', event => {
    walkthrough.currentTime = Number(chapter.dataset.time);
    updateChapter();
    const bounds = walkthrough.getBoundingClientRect();
    if (event.detail > 0 && window.matchMedia('(pointer: coarse)').matches && (bounds.top < 0 || bounds.bottom > window.innerHeight)) {
      walkthrough.scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    }
    const attempt = walkthrough.play();
    if (attempt) attempt.catch(() => {
      document.querySelector('#player-status').textContent = 'Playback could not start. Try the video controls.';
    });
  }));
  walkthrough.addEventListener('timeupdate', updateChapter);
  walkthrough.addEventListener('seeked', updateChapter);
  walkthrough.addEventListener('play', () => {
    video.pause();
    document.querySelector('#player-status').textContent = '';
  });
  walkthrough.addEventListener('error', () => {
    document.querySelector('#player-status').textContent = 'The local walkthrough could not be loaded.';
  });

  const roomNames = { living: 'Living room', kitchen: 'Kitchen', bedroom1: 'Bedroom 1', bedroom2: 'Bedroom 2', bathroom: 'Bathroom', study: 'Study', balcony: 'Balcony' };
  const roomControls = [...document.querySelectorAll('[data-room]')];
  function selectRoom(room) {
    if (!roomNames[room]) return;
    roomControls.forEach(control => {
      const selected = control.dataset.room === room;
      control.classList.toggle('selected', selected);
      control.setAttribute('aria-pressed', String(selected));
    });
    document.querySelector('#room-status').textContent = 'Selected · ' + roomNames[room];
  }
  roomControls.forEach(control => control.addEventListener('click', () => selectRoom(control.dataset.room)));

  const dialog = document.querySelector('#plan-dialog');
  const open = document.querySelector('#zoom-open');
  const scale = document.querySelector('#zoom-scale');
  const viewport = dialog.querySelector('.dialog-viewport');
  function setZoom(zoomed) {
    viewport.classList.toggle('zoomed', zoomed);
    scale.setAttribute('aria-pressed', String(zoomed));
    scale.textContent = zoomed ? 'Zoom out −' : 'Zoom in +';
    viewport.scrollTo(0, 0);
  }
  open.addEventListener('click', () => { setZoom(false); dialog.showModal(); });
  scale.addEventListener('click', () => setZoom(!viewport.classList.contains('zoomed')));
  document.querySelector('#zoom-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => open.focus());
})();
