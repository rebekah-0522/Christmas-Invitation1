/* Venom EPM · Christmas 2026 — shared interactions */
document.addEventListener('DOMContentLoaded', function () {

  /* Protect photos: block right-click, drag and long-press save on all images */
  document.addEventListener('contextmenu', function (e) {
    if (e.target && (e.target.tagName === 'IMG' || e.target.closest('.team-photo, .lightbox'))) {
      e.preventDefault();
    }
  });
  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.tagName === 'IMG') e.preventDefault();
  });
  document.querySelectorAll('img').forEach(function (im) {
    im.setAttribute('draggable', 'false');
    im.setAttribute('oncontextmenu', 'return false');
  });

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

  /* Flexible photo walls — add images named <team>-01.jpg, -02.jpg ... */
  var MAX_PHOTOS = 12;
  var embeddedPhotos = window.__TEAM_PHOTOS__ || null;
  var walls = Array.prototype.slice.call(document.querySelectorAll('.team-photos[data-gallery]'));

  function resolveSources(key, cb) {
    if (embeddedPhotos && Object.prototype.hasOwnProperty.call(embeddedPhotos, key)) {
      cb(embeddedPhotos[key].slice());
      return;
    }
    var found = {}, done = 0;
    for (var i = 1; i <= MAX_PHOTOS; i++) {
      (function (n) {
        var src = 'assets/images/teams/' + key + '-' + (n < 10 ? '0' + n : '' + n) + '.jpg';
        var probe = new Image();
        function finish(ok) {
          if (ok) found[n] = { src: src, w: probe.naturalWidth, h: probe.naturalHeight };
          if (++done === MAX_PHOTOS) {
            cb(Object.keys(found).sort().map(function (k) { return found[k]; }));
          }
        }
        probe.onload = function () { finish(true); };
        probe.onerror = function () { finish(false); };
        probe.src = src;
      })(i);
    }
  }

  function metaFor(wrap, i) {
    var specific = (wrap.getAttribute('data-tags') || '').split('|').filter(Boolean);
    var num = ('0' + (i + 1)).slice(-2);
    var tag = specific[i] || wrap.getAttribute('data-tag') || '';
    var noTag = wrap.hasAttribute('data-no-tag');
    return {
      tag: noTag ? '' : (num + ' · ' + tag),
      caption: noTag ? (wrap.getAttribute('data-label') || '') : (specific[i] || (wrap.getAttribute('data-label') + ' · Photo ' + num))
    };
  }

  function layoutWalls() {
    walls.forEach(function (wrap) {
      var n = wrap.querySelectorAll('.team-photo').length;
      if (!n) return;
      var card = wrap.closest ? wrap.closest('.team-card') : null;
      var wide = card && card.getBoundingClientRect().width > 700;
      var cols;
      if (n === 1) cols = 1;
      else if (n === 2) cols = 2;
      else if (n === 3) cols = wide ? 3 : 2;
      else if (n === 4) cols = 2;
      else cols = wide ? 3 : 2;
      if (window.innerWidth <= 620) cols = Math.min(cols, 2);
      wrap.style.setProperty('--cols', cols);
    });
  }

  walls.forEach(function (wrap) {
    var key = wrap.getAttribute('data-gallery');
    resolveSources(key, function (sources) {
      sources.forEach(function (photo, i) {
        var src = typeof photo === 'string' ? photo : photo.src;
        var meta = metaFor(wrap, i);
        var fig = document.createElement('figure');
        fig.className = 'team-photo';
        fig.setAttribute('data-caption', meta.caption);
        var im = document.createElement('img');
        im.src = src; im.alt = meta.caption;
        if (photo.w && photo.h) { im.width = photo.w; im.height = photo.h; }
        im.loading = 'lazy'; im.decoding = 'async';
        fig.appendChild(im);
        if (meta.tag) {
          var tag = document.createElement('span');
          tag.className = 'photo-tag'; tag.textContent = meta.tag;
          fig.appendChild(tag);
        } else {
          fig.classList.add('no-caption');
        }
        wrap.appendChild(fig);
      });
      if (sources.length >= 5) {
        var card = wrap.closest ? wrap.closest('.team-card') : null;
        if (card) card.classList.add('wide-card');
      }
      layoutWalls();
    });
  });
  window.addEventListener('resize', layoutWalls);

  /* Countdown to the party */
  var box = document.querySelector('[data-countdown]');
  if (box) {
    var target = new Date('2026-12-25T15:30:00+08:00').getTime();
    function render() {
      var diff = target - Date.now();
      if (diff <= 0) {
        box.innerHTML = '<div class="count-cell"><span class="count-num">✦</span><span class="count-label">See you at C02-4F Magic & Cavaliers</span></div>';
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

    /* Music is intentionally NOT preloaded: on mobile a 3.8MB background
       download competes with the page and makes it feel slow. It loads only
       when the visitor taps Enter (a real gesture, after first paint). */
    audio.preload = 'none';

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
    /* Keep the loop rock-solid on mobile browsers where the loop attribute
       can be ignored: on natural end, rewind and resume (unless muted). */
    audio.loop = true;
    audio.addEventListener('ended', function () {
      if (userMuted) return;
      audio.currentTime = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    });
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

  /* Touch: highlight only on a real tap, never while scrolling. Adding the
     class on touchstart made photos jitter as the finger swept the screen. */
  if ('ontouchstart' in window) {
    document.querySelectorAll('.team-card').forEach(function (card) {
      var sx = 0, sy = 0;
      card.addEventListener('touchstart', function (e) {
        sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      }, { passive: true });
      card.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0];
        if (Math.abs(t.clientX - sx) < 8 && Math.abs(t.clientY - sy) < 8) {
          card.classList.add('tapped');
          setTimeout(function () { card.classList.remove('tapped'); }, 420);
        }
      }, { passive: true });
    });
  }

  /* Photo gallery lightbox — counter, filmstrip, keyboard + swipe */
  var lb = document.getElementById('lightbox');
  if (lb) {
    var img = lb.querySelector('.lb-img');
    var cap = lb.querySelector('.lightbox-cap');
    var countEl = document.getElementById('lbCount');
    var strip = document.getElementById('lbFilmstrip');
    var idx = 0;
    var activeWall = null;

    /* Browse only within the section the photo was opened from */
    function currentPhotos() {
      var scope = activeWall || document;
      return Array.prototype.slice.call(scope.querySelectorAll('.team-photo'));
    }
    function buildStrip(photos) {
      if (!strip) return;
      strip.innerHTML = '';
      photos.forEach(function (figure, i) {
        var thumb = document.createElement('button');
        thumb.className = 'lb-thumb';
        thumb.type = 'button';
        thumb.setAttribute('aria-label', 'Photo ' + (i + 1));
        var t = document.createElement('img');
        t.src = figure.querySelector('img').src;
        t.alt = '';
        thumb.appendChild(t);
        thumb.addEventListener('click', function () { show(i); });
        strip.appendChild(thumb);
      });
    }
    function show(i) {
      var photos = currentPhotos();
      if (!photos.length) return;
      idx = (i + photos.length) % photos.length;
      var figure = photos[idx];
      var image = figure.querySelector('img');
      img.src = image.src;
      img.alt = image.alt;
      cap.textContent = figure.getAttribute('data-caption') || '';
      if (countEl) countEl.innerHTML = '<b>' + ('0' + (idx + 1)).slice(-2) + '</b> / ' + ('0' + photos.length).slice(-2);
      if (strip) {
        Array.prototype.forEach.call(strip.children, function (c, n) {
          c.classList.toggle('active', n === idx);
          if (n === idx) c.scrollIntoView({ block: 'nearest', inline: 'center' });
        });
      }
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }
    document.addEventListener('click', function (e) {
      var figure = e.target.closest ? e.target.closest('.team-photo') : null;
      if (!figure) return;
      activeWall = figure.closest ? figure.closest('.team-photos') : null;
      var photos = currentPhotos();
      var i = photos.indexOf(figure);
      if (i >= 0) { buildStrip(photos); show(i); }
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-nav.prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-nav.next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    var touchX = null;
    lb.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].screenX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].screenX - touchX;
      if (Math.abs(dx) > 55) show(idx + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });
  }
});
