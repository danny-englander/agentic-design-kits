/* Pages that turn in place. Plain JavaScript, no dependencies. Pairs with .pager in theme.css.
   Loads another page of a list without a full page load. Wrap the list and its pager; what is
   in the wrapper is what changes, and the rest of the page stays as it is:

     <div data-paged>
       <ol class="post-list">…</ol>
       <nav class="pager" aria-label="Blog pages">…</nav>
     </div>

   - The pager's links stay real links to real pages, so they work without this script, in a
     new tab and for search engines. A plain click fetches the linked page and swaps in its
     [data-paged]. Every page of the list needs the wrapper, and one page has one.
   - The address, the title, the h1 and the canonical link become the new page's.
   - The page glides up to the top of the list (jumps, with Reduce Motion). Back and Forward
     turn the page too, and Back returns to where you were on it.
   - Keyboard focus moves to the new list, and a screen reader hears "Page 2 of 4".
   - If the page can't be fetched, the browser loads it the ordinary way.
   - A script that set up something inside the list has to do it again for the new one: listen
     for 'pager:change' on document. Scripts inside the wrapper don't run. */
(function () {
  function block() { return document.querySelector('[data-paged]'); }
  if (!block()) return;

  var shown = location.pathname + location.search;   // the page the list is showing
  var turn = 0;                                       // counts requests, so only the newest one counts
  var status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('aria-live', 'polite');
  block().after(status);

  function toStart() {
    var topbar = document.querySelector('.topbar');
    var top = block().getBoundingClientRect().top + scrollY - (topbar ? topbar.offsetHeight : 0) - 24;
    var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  /** Copy what names the page from the fetched one: its title, h1 and canonical link. */
  function rename(doc) {
    document.title = doc.title;
    var h1 = document.querySelector('h1');
    var newH1 = doc.querySelector('h1');
    if (h1 && newH1 && !block().contains(h1) && h1.textContent !== newH1.textContent) h1.replaceChildren.apply(h1, newH1.childNodes);
    var link = document.querySelector('link[rel="canonical"]');
    var newLink = doc.querySelector('link[rel="canonical"]');
    if (link && newLink) link.setAttribute('href', newLink.getAttribute('href'));
  }

  /** `back` is set for Back and Forward, where the address has already changed: { y: where to scroll }. */
  function show(url, back) {
    var mine = ++turn;
    block().setAttribute('aria-busy', 'true');
    fetch(url.href)
      .then(function (res) {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then(function (html) {
        if (mine !== turn) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var next = doc.querySelector('[data-paged]');
        if (!next) throw new Error('no [data-paged]');
        if (!back) {
          // Kept with the page being left, for Back.
          history.replaceState(Object.assign({}, history.state, { pagerY: scrollY }), '');
          history.pushState(null, '', url.href);
        }
        shown = url.pathname + url.search;
        rename(doc);
        next.tabIndex = -1;
        block().replaceWith(next);
        next.focus({ preventScroll: true });
        if (back && typeof back.y === 'number') scrollTo({ top: back.y, behavior: 'instant' });
        else toStart();
        var current = next.querySelector('.pager [aria-current="page"]');
        status.textContent = current ? current.getAttribute('aria-label') || document.title : document.title;
        document.dispatchEvent(new CustomEvent('pager:change', { detail: { url: url.href } }));
      })
      .catch(function () {
        if (mine !== turn) return;
        if (back) location.reload();
        else location.assign(url.href);
      });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-paged] .pager a[href]');
    if (!link || link.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var url = new URL(link.href);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    if (url.pathname + url.search !== shown) return show(url);
    turn++;   // the page already showing: drop any other on its way
    block().removeAttribute('aria-busy');
    toStart();
  });

  // A change of #hash alone also fires this, and is left alone.
  addEventListener('popstate', function (e) {
    if (location.pathname + location.search === shown) {
      turn++;
      block().removeAttribute('aria-busy');
    } else show(new URL(location.href), { y: e.state && e.state.pagerY });
  });
})();
