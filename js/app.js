/* Annex B — site engine */

(function () {
  'use strict';

  // --- Splash ---

  var splash = document.getElementById('splash');
  if (splash) {
    // Hold logo visible, then fade the whole splash out
    setTimeout(function () {
      splash.classList.add('fading');
    }, 2200);
    splash.addEventListener('transitionend', function () {
      splash.classList.add('done');
    });
  }

  // --- Navigation ---

  const nav = document.querySelector('.site-nav');
  const links = document.querySelectorAll('[data-page]');
  const toggle = document.querySelector('.nav-toggle');
  const navLeft = document.querySelector('.nav-left');
  const navRight = document.querySelector('.nav-right');

  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      navigateTo(link.dataset.page);
      closeMobile();
    });
  });

  if (toggle) {
    toggle.addEventListener('click', function () {
      toggle.classList.toggle('open');
      if (navLeft) navLeft.classList.toggle('open');
      if (navRight) navRight.classList.toggle('open');
    });
  }

  function closeMobile() {
    if (toggle) toggle.classList.remove('open');
    if (navLeft) navLeft.classList.remove('open');
    if (navRight) navRight.classList.remove('open');
  }

  function navigateTo(page) {
    var target = document.getElementById('page-' + page);
    if (!target) return;

    history.pushState(null, '', '#' + page);

    links.forEach(function (l) { l.classList.remove('active'); });
    document.querySelectorAll('[data-page="' + page + '"]').forEach(function (l) {
      l.classList.add('active');
    });

    document.querySelectorAll('.page.active').forEach(function (p) {
      p.classList.remove('active');
    });

    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  window.addEventListener('popstate', function () {
    var hash = window.location.hash.replace('#', '') || 'home';
    navigateTo(hash);
  });

  // Init from hash
  var initHash = window.location.hash.replace('#', '') || 'home';
  navigateTo(initHash);

  // --- Album Detail ---

  var albumData = {
    'cauterize': {
      title: 'cauterize',
      meta: '2025 — single — upcoming',
      art: 'images/cauterize.jpg',
      tracks: [
        { name: 'cauterize', dur: '' }
      ],
      links: null
    },
    'eli': {
      title: 'Eli',
      meta: '2024 — single',
      art: 'images/eli.jpg',
      tracks: [
        { name: 'Eli', dur: '' }
      ],
      links: {
        spotify: 'https://open.spotify.com/track/0oiWToXxBddfgH4nIha35L?si=ab2b130024bd4707',
        apple: 'https://music.apple.com/us/album/eli-single-version/1871765014?i=1871765015',
        youtube: 'https://www.youtube.com/watch?v=83ks_a21f4E'
      }
    },
    'gone-ep': {
      title: 'Gone',
      meta: '2024 — EP',
      art: 'images/Gone EP Cover FINAL.jpg',
      tracks: [
        { name: 'gone', dur: '' },
        { name: 'meridian', dur: '' },
        { name: 'remain', dur: '' },
        { name: "i'msick", dur: '' }
      ],
      links: {
        spotify: 'https://open.spotify.com/album/2TG4bbK8hV6BfeiJoFC7zY?si=8y7ZdHKURkq307TW5E3pWg',
        apple: 'https://music.apple.com/us/album/gone-ep-version-single/1760776456',
        youtube: 'https://www.youtube.com/watch?v=q8r6I66yM7c'
      }
    },
    'remain': {
      title: 'Remain',
      meta: '2023 — single',
      art: 'images/Remain - Single AA.jpg',
      tracks: [
        { name: 'Remain', dur: '' }
      ],
      links: {
        spotify: 'https://open.spotify.com/track/0C2QQewm5zlSDAMKnwMCXL?si=38129e5dd5664ffd',
        apple: 'https://music.apple.com/us/album/remain-single-version/1751055056?i=1751055057',
        youtube: 'https://www.youtube.com/watch?v=yefVwKUTVjk'
      }
    },
    'imsick': {
      title: "I'mSick",
      meta: '2023 — single',
      art: "images/I'mSick - Single AA.jpg",
      tracks: [
        { name: "I'mSick", dur: '' }
      ],
      links: {
        spotify: 'https://open.spotify.com/track/6DzaAPpolatocHeDJ4hW3h?si=2a5ce84d75ca413b',
        apple: 'https://music.apple.com/us/album/imsick-single-version/1744654093?i=1744654094',
        youtube: 'https://www.youtube.com/watch?v=XPelrQAVodk'
      }
    }
  };

  var overlay = document.querySelector('.album-overlay');
  var overlayClose = document.querySelector('.overlay-close');

  document.querySelectorAll('.release-card, .release-row').forEach(function (row) {
    row.addEventListener('click', function () {
      var id = row.dataset.album;
      openAlbum(id);
    });
  });

  // Also allow clicking latest release art
  var latestClick = document.querySelector('.latest-art-link');
  if (latestClick) {
    latestClick.addEventListener('click', function (e) {
      e.preventDefault();
      openAlbum(latestClick.dataset.album);
    });
  }

  function openAlbum(id) {
    var data = albumData[id];
    if (!data || !overlay) return;

    overlay.querySelector('.album-overlay-title').textContent = data.title;
    overlay.querySelector('.album-overlay-meta').textContent = data.meta;

    var artImg = overlay.querySelector('.album-overlay-art img');
    if (artImg) artImg.src = data.art;

    // Set blurred background art
    var bgImg = overlay.querySelector('.album-overlay-bg-img');
    if (bgImg) bgImg.src = data.art;

    var trackListEl = overlay.querySelector('.track-list');
    trackListEl.innerHTML = data.tracks.map(function (t, i) {
      return '<div class="track-item">' +
        '<span class="track-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="track-name">' + t.name + '</span>' +
        (t.dur ? '<span class="track-dur">' + t.dur + '</span>' : '') +
        '</div>';
    }).join('');

    // Stream links
    var streamLinksEl = overlay.querySelector('.stream-links');
    if (data.links) {
      var linksHtml = '';
      if (data.links.spotify) linksHtml += '<a href="' + data.links.spotify + '" target="_blank" rel="noopener">spotify</a>';
      if (data.links.apple) linksHtml += '<a href="' + data.links.apple + '" target="_blank" rel="noopener">apple music</a>';
      if (data.links.youtube) linksHtml += '<a href="' + data.links.youtube + '" target="_blank" rel="noopener">youtube</a>';
      streamLinksEl.innerHTML = linksHtml;
    } else {
      streamLinksEl.innerHTML = '<span class="overlay-note">not yet released.</span>';
    }

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAlbum() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (overlayClose) overlayClose.addEventListener('click', closeAlbum);
  if (overlay) overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeAlbum();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAlbum();
  });

})();
