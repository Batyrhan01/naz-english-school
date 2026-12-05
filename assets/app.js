// NAZ English Language School: меню, подбор курса, заявка в WhatsApp
(function () {
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // появление блоков при прокрутке
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !still) {
    var items = document.querySelectorAll('.sec h2, .sec .lead, .sec .photo, .card, .opt, .result, .contacts a, .sec form, .sec--brand .btn-row, .hero--page h1, .hero--page .hero__lead, .prices li, .sec table');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var t = en.target;
          t.classList.add('in'); io.unobserve(t);
          // после появления возвращаем обычные стили, чтобы наведение работало без задержки
          setTimeout(function () { t.classList.remove('rv', 'in'); t.style.removeProperty('--d'); }, 1200);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', Math.min(sib, 5) * 70 + 'ms');
      el.classList.add('rv');
      io.observe(el);
    });
    document.documentElement.classList.add('has-rv');
    // сдвиг голубого пятна за фото на первом экране
    var art = document.querySelector('.hero__art');
    if (art) {
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () { art.style.setProperty('--py', Math.min(window.scrollY, 600) * 0.06 + 'px'); ticking = false; });
      }, { passive: true });
    }
  }

  // подбор курса
  var picker = document.querySelector('[data-picker]');
  if (picker) {
    var data = JSON.parse(document.getElementById('picker-data').textContent);
    var opts = picker.querySelectorAll('.opt');
    var out = picker.querySelector('.result');
    var wa = picker.getAttribute('data-wa');
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var show = function (i, swap) {
      var d = data.items[i];
      opts.forEach(function (o, k) { o.setAttribute('aria-checked', k === i ? 'true' : 'false'); o.tabIndex = k === i ? 0 : -1; });
      out.innerHTML =
        '<h3>' + esc(d.title) + '</h3>' +
        '<p class="price">' + esc(d.price) + ' <small>' + esc(d.unit) + '</small></p>' +
        '<ul class="ticks">' + d.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
        '<div class="result__who">' + d.who.map(function (w) { return '<img src="' + esc(w.img) + '" alt="" width="44" height="44">'; }).join('') + '<span>' + esc(d.whoText) + '</span></div>' +
        '<div class="btn-row"><a class="btn btn--light" href="' + wa + encodeURIComponent(d.msg) + '">' + esc(data.cta) + '</a>' +
        '<a class="btn btn--secondary" style="background:transparent;border-color:#fff;color:#fff" href="' + esc(d.href) + '">' + esc(data.more) + '</a></div>';
      if (swap) { out.removeAttribute('data-swap'); void out.offsetWidth; out.setAttribute('data-swap', ''); }
    };
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { show(i, true); });
      o.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % opts.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + opts.length) % opts.length;
        if (n !== null) { e.preventDefault(); opts[n].focus(); show(n, true); }
      });
    });
    show(0, false);
  }

  // заявка: собирает текст и открывает WhatsApp
  var form = document.querySelector('[data-wa-form]');
  if (form) {
    form.addEventListener('submit', function () {
      var f = new FormData(form);
      var parts = [form.getAttribute('data-intro')];
      form.querySelectorAll('[name]').forEach(function (el) {
        if (el.name === 'text') return;
        var v = (f.get(el.name) || '').toString().trim();
        if (v) parts.push(el.getAttribute('data-label') + ': ' + v);
      });
      form.querySelector('[name="text"]').value = parts.join('\n');
    });
  }
})();
