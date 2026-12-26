/* Banner: one short message under the top bar that a visitor can close for good.
   Plain JavaScript, no dependencies. Pairs with .banner in theme.css.
   Markup it expects (Banner.astro writes it for you), the first thing in [data-panel-page]:

     <script>
       try {
         if (localStorage.getItem('banner-dismissed') === 'The shop is closed until Monday.')
           document.documentElement.setAttribute('data-banner-dismissed', '');
       } catch (e) {}
     </script>
     <section class="banner" aria-label="Announcement"
              data-banner="The shop is closed until Monday."   what a dismissal is tied to: the message
              data-banner-key="banner-dismissed">              where it is kept (localStorage)
       <p class="banner-text">The shop is closed until Monday.</p>
       <button type="button" class="banner-close" data-banner-close
               aria-label="Dismiss announcement" title="Dismiss"><i></i><i></i></button>
     </section>

   - Closing it saves data-banner, so the same message stays closed and a new one shows.
   - The inline script goes before the banner, so a closed one is hidden before it is drawn.
   - Focus moves to <main>, since the button goes away with focus on it: Tab carries on from there.
   localStorage can throw or be empty (private windows, blocked site data); the banner still
   closes, for that page view only. */
(function () {
  var banner = document.querySelector('.banner[data-banner]');
  var button = banner && banner.querySelector('[data-banner-close]');
  if (!button) return;

  button.addEventListener('click', function () {
    try {
      localStorage.setItem(banner.getAttribute('data-banner-key') || 'banner-dismissed', banner.getAttribute('data-banner'));
    } catch (e) { /* remembering is a convenience */ }
    var main = document.querySelector('main');
    if (main) {
      if (!main.hasAttribute('tabindex')) main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    banner.remove();
  });
})();
