(function () {
  const root = document.documentElement;

  /* 1. Theme Toggle + Giscus Sync */
  const toggleBtn = document.getElementById('theme-toggle');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function getGiscusTheme(theme) {
    const wrapper = document.querySelector('.giscus-wrapper');
    if (!wrapper) return theme === 'dark' ? 'noborder_dark' : 'noborder_light';
    return theme === 'dark'
      ? (wrapper.dataset.giscusDarkTheme || 'noborder_dark')
      : (wrapper.dataset.giscusLightTheme || 'noborder_light');
  }

  function syncGiscusTheme(theme) {
    const iframe = document.querySelector('iframe.giscus-frame');
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      { giscus: { setConfig: { theme: getGiscusTheme(theme) } } },
      'https://giscus.app'
    );
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      try { localStorage.setItem('theme', theme); } catch (_) {}
    }
    syncGiscusTheme(theme);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  const mediaDark = window.matchMedia('(prefers-color-scheme: dark)');
  mediaDark.addEventListener('change', (e) => {
    try {
      if (!localStorage.getItem('theme')) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    } catch (_) {}
  });

  /* 2. Mount Giscus Dynamically with Matching Theme */
  const giscusWrapper = document.querySelector('.giscus-wrapper');
  if (giscusWrapper && giscusWrapper.dataset.giscusRepo) {
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', giscusWrapper.dataset.giscusRepo);
    script.setAttribute('data-repo-id', giscusWrapper.dataset.giscusRepoId);
    script.setAttribute('data-category', giscusWrapper.dataset.giscusCategory);
    script.setAttribute('data-category-id', giscusWrapper.dataset.giscusCategoryId);
    script.setAttribute('data-mapping', giscusWrapper.dataset.giscusMapping);
    script.setAttribute('data-strict', giscusWrapper.dataset.giscusStrict);
    script.setAttribute('data-reactions-enabled', giscusWrapper.dataset.giscusReactions);
    script.setAttribute('data-emit-metadata', giscusWrapper.dataset.giscusEmitMetadata);
    script.setAttribute('data-input-position', giscusWrapper.dataset.giscusInputPosition);
    script.setAttribute('data-theme', getGiscusTheme(currentTheme()));
    script.setAttribute('data-lang', giscusWrapper.dataset.giscusLang);
    script.setAttribute('data-loading', giscusWrapper.dataset.giscusLoading);
    giscusWrapper.appendChild(script);
  }

  /* 3. Code Block Copy Button */
  document.querySelectorAll('.prose pre').forEach((pre) => {
    const container = pre.closest('.highlight') || pre;
    if (container.parentElement && container.parentElement.classList.contains('code-block-wrap')) {
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    container.parentNode.insertBefore(wrap, container);
    wrap.appendChild(container);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', '复制代码');

    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText;
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('is-copied');
        }, 1600);
      } catch (_) {
        btn.textContent = 'Failed';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
      }
    });

    wrap.appendChild(btn);
  });

  /* 4. Active TOC Tracking */
  const tocLinks = Array.from(document.querySelectorAll('.toc-aside nav#TableOfContents a'));
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const headingMap = new Map();
    tocLinks.forEach((link) => {
      const id = decodeURIComponent(link.getAttribute('href') || '').replace(/^#/, '');
      const heading = id ? document.getElementById(id) : null;
      if (heading) headingMap.set(heading, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tocLinks.forEach((l) => l.classList.remove('is-active'));
            const active = headingMap.get(entry.target);
            if (active) active.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-12% 0px -75% 0px' }
    );

    headingMap.forEach((_, heading) => observer.observe(heading));
  }

  /* 5. Client-side Static Search */
  const searchPanel = document.querySelector('.search-panel');
  if (searchPanel) {
    const input = document.getElementById('search-input');
    const status = document.getElementById('search-status');
    const list = document.getElementById('search-results');
    const indexUrl = searchPanel.dataset.indexUrl || '/index.json';
    let items = null;

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[ch]));
    }

    function highlight(text, terms) {
      let out = escapeHtml(text);
      terms.forEach((term) => {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (!escaped) return;
        out = out.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
      });
      return out;
    }

    async function loadIndex() {
      if (items !== null) return items;
      status.textContent = '正在加载索引…';
      try {
        const res = await fetch(indexUrl);
        items = await res.json();
        status.textContent = `已索引 ${items.length} 条记录`;
      } catch (_) {
        items = [];
        status.textContent = '索引加载失败，请稍后重试。';
      }
      return items;
    }

    function render(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        list.innerHTML = '';
        status.textContent = items ? `已索引 ${items.length} 条记录` : '';
        return;
      }

      const terms = q.split(/\s+/).filter(Boolean);
      const matches = (items || []).filter((item) => {
        const haystack = [
          item.title,
          item.summary,
          (item.tags || []).join(' '),
          item.content
        ].join(' ').toLowerCase();
        return terms.every((t) => haystack.includes(t));
      });

      status.textContent = matches.length
        ? `找到 ${matches.length} 条结果`
        : '没有找到匹配的内容';

      list.innerHTML = matches.map((item) => {
        const badge = item.section === 'thoughts' ? '<span class="kind-badge">想法</span>' : '';
        const summary = item.summary
          ? `<span class="post-row-summary">${highlight(item.summary, terms)}</span>`
          : '';
        return `
          <li class="post-row">
            <a class="post-row-link" href="${escapeHtml(item.permalink)}">
              <time class="post-date">${escapeHtml(item.date)}</time>
              <span class="post-row-body">
                <span class="post-row-title">${highlight(item.title, terms)}${badge}</span>
                ${summary}
              </span>
            </a>
          </li>
        `;
      }).join('');
    }

    loadIndex();

    input.addEventListener('input', async () => {
      await loadIndex();
      render(input.value);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== input && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        input.focus();
      }
    });
  }
})();
