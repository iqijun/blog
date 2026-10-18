/* qijun theme — 交互脚本(无依赖) */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var cfg = window.__QJ || {};

  /* ---------- 深色模式 ---------- */
  function currentTheme() { return root.dataset.theme === 'dark' ? 'dark' : 'light'; }

  function syncUtterances(theme) {
    var frame = $('iframe.utterances-frame');
    if (!frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage(
      { type: 'set-theme', theme: theme === 'dark' ? 'github-dark' : 'github-light' },
      'https://utteranc.es'
    );
  }

  var themeBtn = $('#theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* 隐私模式下忽略 */ }
      syncUtterances(next);
    });
  }

  /* ---------- 移动端导航 ---------- */
  var navBtn = $('#nav-toggle');
  var nav = $('#nav');
  if (navBtn && nav) {
    navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) nav.classList.remove('is-open');
    });
  }

  /* ---------- 滚动: 页头阴影 / 阅读进度 / 回到顶部 / 目录高亮 ---------- */
  var header = $('#site-header');
  var progress = $('#progress');
  var toTop = $('#to-top');
  var content = $('#post-content');
  var tocLinks = $$('.toc-link');
  var headings = [];

  if (content && tocLinks.length) {
    tocLinks.forEach(function (a) {
      var id = decodeURIComponent((a.getAttribute('href') || '').slice(1));
      var el = id && doc.getElementById(id);
      if (el) headings.push({ el: el, link: a });
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || root.scrollTop;

      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (toTop) toTop.hidden = y < 600;

      if (progress) {
        var target = content || doc.body;
        var rect = target.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.6;
        var done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
        progress.style.transform = 'scaleX(' + (content ? done : Math.min(1, y / Math.max(1, root.scrollHeight - window.innerHeight))) + ')';
      }

      if (headings.length) {
        var active = null;
        for (var i = 0; i < headings.length; i++) {
          if (headings[i].el.getBoundingClientRect().top <= 110) active = headings[i]; else break;
        }
        headings.forEach(function (h) { h.link.classList.toggle('is-active', h === active); });
        if (active) {
          var box = active.link.closest('.toc-box');
          if (box && box.scrollHeight > box.clientHeight) {
            var l = active.link.offsetTop - box.clientHeight / 2;
            box.scrollTop = Math.max(0, l);
          }
        }
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- 代码块: 语言标签 + 复制按钮 ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      doc.body.removeChild(ta);
    });
  }

  $$('figure.highlight').forEach(function (fig) {
    var lang = fig.className.replace('highlight', '').trim().split(/\s+/)[0];
    if (lang && lang !== 'plain' && lang !== 'plaintext') fig.setAttribute('data-lang', lang);

    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '复制';
    btn.setAttribute('aria-label', '复制代码');
    btn.addEventListener('click', function () {
      // Hexo 用 <br> 分行, textContent 会丢掉换行, 因此逐行取文本再拼接
      var lines = $$('.code .line', fig).map(function (l) { return l.textContent; });
      var text = lines.length ? lines.join('\n') : ($('.code', fig) || fig).textContent;
      copyText(text).then(function () {
        btn.textContent = '已复制';
        btn.classList.add('is-done');
        setTimeout(function () { btn.textContent = '复制'; btn.classList.remove('is-done'); }, 1600);
      }, function () { btn.textContent = '失败'; });
    });
    fig.appendChild(btn);
  });

  /* ---------- 正文图片: 懒加载 + 点击放大 ---------- */
  var lightbox = $('#lightbox');
  var lightboxImg = lightbox && $('img', lightbox);

  $$('.prose img').forEach(function (img) {
    if (!img.hasAttribute('loading')) img.loading = 'lazy';
    img.decoding = 'async';
  });

  function closeLightbox() { if (lightbox) lightbox.hidden = true; }
  if (lightbox && lightboxImg) {
    lightbox.addEventListener('click', closeLightbox);
    $$('.prose img').forEach(function (img) {
      if (img.closest('a')) { img.style.cursor = 'pointer'; return; }
      img.addEventListener('click', function () {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || '';
        lightbox.hidden = false;
      });
    });
  }

  /* ---------- 评论 (utterances), 滚到附近再加载 ---------- */
  var host = $('#utterances-host');
  if (host && cfg.utterances && cfg.utterances.repo) {
    var loaded = false;
    var load = function () {
      if (loaded) return;
      loaded = true;
      var s = doc.createElement('script');
      s.src = 'https://utteranc.es/client.js';
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.setAttribute('repo', cfg.utterances.repo);
      s.setAttribute('issue-term', cfg.utterances.issueTerm || 'pathname');
      s.setAttribute('theme', currentTheme() === 'dark' ? 'github-dark' : 'github-light');
      host.appendChild(s);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { load(); io.disconnect(); }
      }, { rootMargin: '500px 0px' });
      io.observe(host);
    } else {
      load();
    }
  }

  /* ---------- 站内搜索 (读取 search.xml, 浏览器端检索) ---------- */
  var searchEl = $('#search');
  var input = $('#search-input');
  var resultsEl = $('#search-results');
  var statusEl = $('#search-status');
  var index = null;
  var loading = null;
  var activeIdx = -1;

  var decoder = doc.createElement('textarea');
  function decode(html) {
    decoder.innerHTML = html;
    return decoder.value;
  }
  function plain(html) {
    return decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  }
  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    statusEl.textContent = '正在加载索引…';
    loading = fetch(cfg.search || '/search.xml')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (xml) {
        var d = new DOMParser().parseFromString(xml, 'text/xml');
        index = $$('entry', d).map(function (en) {
          var get = function (tag) { var n = en.getElementsByTagName(tag)[0]; return n ? n.textContent : ''; };
          var title = decode(get('title'));
          var text = plain(get('content'));
          return { title: title, url: get('url'), text: text, lt: title.toLowerCase(), lx: text.toLowerCase() };
        });
        statusEl.textContent = '';
        return index;
      })
      .catch(function () {
        loading = null;
        statusEl.textContent = '索引加载失败，请稍后重试。';
        return [];
      });
    return loading;
  }

  function snippet(item, terms) {
    var pos = -1;
    for (var i = 0; i < terms.length && pos < 0; i++) pos = item.lx.indexOf(terms[i]);
    var start = Math.max(0, pos - 24);
    var s = item.text.slice(start, start + 120);
    return (start > 0 ? '…' : '') + s + (start + 120 < item.text.length ? '…' : '');
  }

  function render(query) {
    var q = query.trim().toLowerCase();
    activeIdx = -1;
    if (!q) { resultsEl.innerHTML = ''; statusEl.textContent = ''; return; }
    var terms = q.split(/\s+/).filter(Boolean);

    var hits = [];
    (index || []).forEach(function (item) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var inTitle = item.lt.indexOf(terms[i]) >= 0;
        var inText = item.lx.indexOf(terms[i]) >= 0;
        if (!inTitle && !inText) return;
        score += (inTitle ? 10 : 0) + (inText ? 1 : 0);
      }
      hits.push({ item: item, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });

    statusEl.textContent = hits.length ? '找到 ' + hits.length + ' 篇' + (hits.length > 30 ? '，显示前 30 篇' : '') : '没有找到相关文章';
    var re = new RegExp('(' + terms.map(function (t) { return reEsc(esc(t)); }).join('|') + ')', 'gi');
    resultsEl.innerHTML = hits.slice(0, 30).map(function (h) {
      var it = h.item;
      return '<li><a href="' + esc(it.url) + '">' +
        '<div class="r-title">' + esc(it.title).replace(re, '<mark>$1</mark>') + '</div>' +
        '<div class="r-snippet">' + esc(snippet(it, terms)).replace(re, '<mark>$1</mark>') + '</div>' +
        '</a></li>';
    }).join('');
  }

  function setActive(i) {
    var links = $$('a', resultsEl);
    if (!links.length) return;
    activeIdx = (i + links.length) % links.length;
    links.forEach(function (a, n) { a.classList.toggle('is-active', n === activeIdx); });
    links[activeIdx].scrollIntoView({ block: 'nearest' });
  }

  function openSearch() {
    if (!searchEl) return;
    searchEl.hidden = false;
    root.style.overflow = 'hidden';
    input.focus();
    input.select();
    loadIndex().then(function () { if (input.value) render(input.value); });
  }
  function closeSearch() {
    if (!searchEl || searchEl.hidden) return;
    searchEl.hidden = true;
    root.style.overflow = '';
  }

  if (searchEl && input) {
    var openBtn = $('#search-open');
    if (openBtn) openBtn.addEventListener('click', openSearch);
    searchEl.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeSearch(); });

    var timer;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { loadIndex().then(function () { render(input.value); }); }, 120);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIdx - 1); }
      else if (e.key === 'Enter') {
        var links = $$('a', resultsEl);
        var target = links[activeIdx >= 0 ? activeIdx : 0];
        if (target) window.location.href = target.href;
      }
    });
  }

  /* ---------- 全局快捷键 ---------- */
  doc.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    if (e.key === 'Escape') { closeSearch(); closeLightbox(); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSearch(); }
  });
})();
