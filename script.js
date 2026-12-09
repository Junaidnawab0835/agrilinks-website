// Agrilinks Enterprises — page behaviours

(function () {
  'use strict';

  var WHATSAPP_NUMBER = '923008670835';
  var FOUNDED = 2000;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header: clear over the film, frosted bar once the announcement has scrolled away
  var header = document.querySelector('.site-header');
  var announce = document.querySelector('.announce');
  var ticking = false;

  function updateHeader() {
    ticking = false;
    header.classList.toggle('is-stuck', window.scrollY > (announce ? announce.offsetHeight : 0) + 8);
  }
  if (header) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); }
    }, { passive: true });
    window.addEventListener('resize', updateHeader);
    updateHeader();
  }

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function closeNav() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });
  }

  // Hero film: pause and play control; stays paused for reduced-motion visitors
  var film = document.getElementById('hero-film');
  var filmToggle = document.getElementById('film-toggle');

  function showFilmState() {
    var paused = film.paused;
    filmToggle.classList.toggle('is-paused', paused);
    filmToggle.querySelector('.film-text').textContent = paused ? 'Play film' : 'Pause film';
    filmToggle.setAttribute('aria-label', paused ? 'Play film' : 'Pause film');
  }
  if (film && filmToggle) {
    filmToggle.hidden = false;
    if (reduceMotion) film.pause();
    film.addEventListener('play', showFilmState);
    film.addEventListener('pause', showFilmState);
    filmToggle.addEventListener('click', function () {
      if (film.paused) { film.play(); } else { film.pause(); }
    });
    showFilmState();
  }

  // Small films in cards: load and play only while on screen
  var lazyFilms = document.querySelectorAll('.lazy-film');
  if (lazyFilms.length && !reduceMotion && 'IntersectionObserver' in window) {
    var filmObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting) {
          var attempt = video.play();
          if (attempt && attempt.catch) attempt.catch(function () {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.25 });
    lazyFilms.forEach(function (video) { filmObserver.observe(video); });
  }

  // Crop calendar data
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WINDOWS = [
    { name: 'Kharif sowing', months: [4, 5, 6] },
    { name: 'Kharif harvest', months: [10, 11, 12] },
    { name: 'Rabi sowing', months: [10, 11, 12] },
    { name: 'Rabi harvest', months: [4, 5] }
  ];
  var now = new Date();
  var month = now.getMonth() + 1;
  var monthName = MONTHS[month - 1];
  var active = WINDOWS.filter(function (w) { return w.months.indexOf(month) !== -1; })
    .map(function (w) { return w.name; });
  // Sowing comes first in the list when both are active
  active.sort(function (a, b) { return (a.indexOf('sowing') === -1) - (b.indexOf('sowing') === -1); });

  // Say what is in season: hero card and the line under the calendar
  var hcLabel = document.getElementById('hc-label');
  if (hcLabel) {
    hcLabel.textContent = (active.length ? 'In season now' : 'Crop calendar') + ' · ' + monthName;
    document.getElementById('hc-big').textContent = active.length ? active[0] : 'Between seasons';
    document.getElementById('hc-sub').textContent = active.length > 1
      ? 'and ' + active[1]
      : (active.length ? 'Sadiqabad, Punjab' : 'A good time to plan the next sowing');
  }

  var calStatus = document.getElementById('cal-status');
  if (calStatus) {
    calStatus.textContent = active.length
      ? 'It is ' + monthName + '. In season now: ' + active.join(' and ') + '.'
      : 'It is ' + monthName + ', between seasons. A good time to plan the next sowing.';
  }

  // Mark the current month on each track
  document.querySelectorAll('.season-panel').forEach(function (panel) {
    panel.style.setProperty('--now', month);
    panel.classList.add('has-now');
  });

  // Season tabs: open on the season whose sowing is current or next
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));

  function selectTab(tab, focus) {
    tabs.forEach(function (other) {
      var on = other === tab;
      other.classList.toggle('is-on', on);
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  if (tabs.length) {
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { selectTab(tab); });
      tab.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          var step = event.key === 'ArrowRight' ? 1 : -1;
          selectTab(tabs[(index + step + tabs.length) % tabs.length], true);
        }
      });
    });
    selectTab(document.getElementById(month <= 6 ? 'tab-kharif' : 'tab-rabi'));
  }

  // Years in business
  var statYears = document.getElementById('stat-years');
  if (statYears) statYears.textContent = String(now.getFullYear() - FOUNDED);

  // Picture rail arrows
  var rail = document.getElementById('rail');
  var railNav = document.querySelector('.rail-nav');
  if (rail && railNav) {
    railNav.hidden = false;
    var slide = function (direction) {
      var card = rail.querySelector('.shot');
      var distance = card ? card.offsetWidth + 16 : 320;
      rail.scrollBy({ left: direction * distance, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    document.getElementById('rail-prev').addEventListener('click', function () { slide(-1); });
    document.getElementById('rail-next').addEventListener('click', function () { slide(1); });
  }

  // Enquiry form: open WhatsApp with the message filled in
  var form = document.getElementById('enquiry');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var lines = [
        'Assalam-o-Alaikum, I have an enquiry from the website.',
        '',
        'Name: ' + (data.get('name') || '').trim()
      ];
      var area = (data.get('area') || '').trim();
      if (area) lines.push('Area: ' + area);
      lines.push('Need: ' + data.get('need'));
      lines.push('');
      lines.push((data.get('message') || '').trim());

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }

  // Keep the footer year current
  var year = document.getElementById('year');
  if (year) year.textContent = String(now.getFullYear());
})();
