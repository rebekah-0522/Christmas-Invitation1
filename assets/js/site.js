/* FATP NPI · Christmas 2026 — shared interactions */
document.addEventListener('DOMContentLoaded', function () {

  /* Nav compact on scroll + active link based on current page */
  var nav = document.querySelector('.site-nav');
  function updateNav() {
    if (nav) nav.classList.toggle('compact', window.scrollY > 30);
  }
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    if ((a.getAttribute('href') || '').toLowerCase() === page) a.classList.add('active');
  });

  /* Reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  if (items.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* Gentle falling snow — restrained, small count */
  var snowLayer = document.querySelector('[data-snow]');
  if (snowLayer) {
    var symbols = ['❆', '❄', '✳'];
    var count = window.innerWidth < 620 ? 9 : 16;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.className = 'snow';
      s.textContent = symbols[i % symbols.length];
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.fontSize = (9 + Math.random() * 13).toFixed(1) + 'px';
      s.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
      s.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
      s.style.opacity = (0.25 + Math.random() * 0.4).toFixed(2);
      snowLayer.appendChild(s);
    }
  }

  /* Countdown to the party */
  var box = document.querySelector('[data-countdown]');
  if (box) {
    var target = new Date('2026-12-25T15:00:00+08:00').getTime();
    function render() {
      var diff = target - Date.now();
      if (diff <= 0) {
        box.innerHTML = '<div class="count-cell"><span class="count-num">✦</span><span class="count-label">See you at C02-4F Magic</span></div>';
        return;
      }
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      var pad = function (n) { return String(n).padStart(2, '0'); };
      box.innerHTML =
        '<div class="count-cell"><span class="count-num">' + pad(d) + '</span><span class="count-label">Days</span></div>' +
        '<div class="count-cell"><span class="count-num">' + pad(h) + '</span><span class="count-label">Hours</span></div>' +
        '<div class="count-cell"><span class="count-num">' + pad(m) + '</span><span class="count-label">Minutes</span></div>' +
        '<div class="count-cell"><span class="count-num">' + pad(s) + '</span><span class="count-label">Seconds</span></div>';
    }
    render();
    setInterval(render, 1000);
  }

  /* Enter gate + background music — a real gesture starts audio reliably */
  var musicBtn = document.getElementById('musicBtn');
  var audio = document.getElementById('bgm');
  var enterGate = document.getElementById('enterGate');
  var enterBtn = document.getElementById('enterBtn');
  var startMusicFn = null;

  if (musicBtn && audio) {
    var userMuted = false;

    function markOn() {
      musicBtn.classList.add('on');
      musicBtn.setAttribute('aria-pressed', 'true');
    }
    function markOff() {
      musicBtn.classList.remove('on');
      musicBtn.setAttribute('aria-pressed', 'false');
    }
    function startMusic() {
      if (userMuted || !audio.paused) return;
      var p = audio.play();
      if (p && p.catch) {
        p.then(markOn).catch(function () { /* blocked until a user gesture — retry below */ });
      } else {
        markOn();
      }
    }
    function stopMusic() {
      audio.pause();
      markOff();
    }
    startMusicFn = startMusic;

    /* Try on load — works in some browsers / returning visits */
    startMusic();

    /* If blocked, the first gesture anywhere starts it (skip the two buttons) */
    function onFirstGesture(e) {
      if ((musicBtn && musicBtn.contains(e.target)) ||
          (enterBtn && enterBtn.contains(e.target))) return;
      startMusic();
      document.removeEventListener('pointerdown', onFirstGesture, true);
      document.removeEventListener('keydown', onFirstGesture, true);
    }
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);

    /* ♫ button remains a mute / unmute toggle */
    musicBtn.addEventListener('click', function () {
      if (userMuted || audio.paused) {
        userMuted = false;
        startMusic();
      } else {
        userMuted = true;
        stopMusic();
      }
    });

    audio.addEventListener('playing', markOn);
    audio.addEventListener('pause', markOff);
    audio.addEventListener('error', function () {
      musicBtn.title = 'Music file: assets/audio/background.mp3';
    });
  }

  /* Gate: clicking Enter is the gesture that unlocks audio, then fade away */
  if (enterGate && enterBtn) {
    document.body.classList.add('gate-open');
    enterBtn.addEventListener('click', function () {
      if (startMusicFn) startMusicFn();
      enterGate.classList.add('is-gone');
      enterGate.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('gate-open');
    });
  }

  /* Small tap highlight on touch devices */
  if ('ontouchstart' in window) {
    document.querySelectorAll('.team-card').forEach(function (card) {
      card.addEventListener('touchstart', function () {
        card.classList.add('tapped');
        setTimeout(function () { card.classList.remove('tapped'); }, 420);
      }, { passive: true });
    });
  }

  /* Photo lightbox */
  var lb = document.getElementById('lightbox');
  if (lb) {
    var img = lb.querySelector('.lb-img');
    var cap = lb.querySelector('.lightbox-cap');
    var photos = Array.prototype.slice.call(document.querySelectorAll('.team-photo'));
    var idx = 0;

    function show(i) {
      if (!photos.length) return;
      idx = (i + photos.length) % photos.length;
      var figure = photos[idx];
      var image = figure.querySelector('img');
      img.src = image.src;
      img.alt = image.alt;
      cap.textContent = figure.getAttribute('data-caption') || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }
    photos.forEach(function (figure) {
      figure.addEventListener('click', function () { show(photos.indexOf(figure)); });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-nav.prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-nav.next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }
});
