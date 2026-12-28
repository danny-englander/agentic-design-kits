/* Links that open an accordion. Plain JavaScript, no dependencies. Pairs with .page-acc in theme.css.
   Markup it expects (PageAccordion.astro writes it for you). The copy button is optional:

     <details class="page-acc" id="delivery-times">
       <summary>…</summary>
       <div class="page-acc-body">
         …
         <button type="button" class="page-acc-copy" data-copy-accordion aria-label="Copy link: Delivery times">Copy link</button>
       </div>
     </details>

   - A link to the accordion's id (/help/#delivery-times) arrives with it open, from another page,
     from the same page or typed in the address bar. So does a link to anything inside it, and an
     accordion inside another opens both.
   - "Copy link" copies the page's address with the accordion's id, says "Link copied" for a
     moment, and a screen reader hears it. If the browser refuses the clipboard, the link goes in
     the address bar instead, and the button says so.
   - Without this script a link still scrolls to the accordion, and the button is hidden. */
(function () {
  /** Opens the accordions around what #hash names. Returns that element if any of them was closed. */
  function reveal(hash) {
    var target = null;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { /* not a valid address */ }
    var opened = false;
    var acc = target && target.closest('.page-acc');
    while (acc) {
      if (!acc.open) acc.open = opened = true;
      acc = acc.parentElement.closest('.page-acc');
    }
    return opened ? target : null;
  }

  // Arriving on the page. The browser may have scrolled already, but near the end of a page it
  // couldn't go far enough until the accordion opened. A reload, or Back, keeps its own place.
  var arrived = reveal(location.hash);
  var visit = performance.getEntriesByType('navigation')[0];
  if (arrived && (!visit || visit.type === 'navigate')) arrived.scrollIntoView();

  addEventListener('hashchange', function () {
    var target = reveal(location.hash);
    if (target) target.scrollIntoView();
  });

  var status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  document.body.append(status);

  function copy(button) {
    var acc = button.closest('.page-acc');
    if (!acc || !acc.id) return;
    var url = new URL(location.href);
    url.hash = acc.id;
    function say(text) {
      if (!button.dataset.label) button.dataset.label = button.textContent;
      button.textContent = status.textContent = text;
      clearTimeout(button.copyTimer);
      button.copyTimer = setTimeout(function () {
        button.textContent = button.dataset.label;
        status.textContent = '';
      }, 2500);
    }
    // There is no navigator.clipboard at all on a plain http address.
    new Promise(function (done) { done(navigator.clipboard.writeText(url.href)); }).then(
      function () { say('Link copied'); },
      function () {
        history.replaceState(history.state, '', url.href);
        say('Link is in the address bar');
      }
    );
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var button = e.target.closest('[data-copy-accordion]');
    if (button) return copy(button);
    // A second click on the same link changes no address, so 'hashchange' doesn't fire for it.
    // Opened here, before the browser scrolls to it.
    var link = e.target.closest('a[href*="#"]');
    if (!link || link.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.href.split('#')[0] === location.href.split('#')[0]) reveal(link.hash);
  });
})();
