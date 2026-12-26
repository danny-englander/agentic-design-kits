/* Info tip: a circled "i" that shows a short message on tap, on hover and on keyboard focus.
   Plain JavaScript, no dependencies. Pairs with .info-tip in theme.css.
   Markup it expects (InfoTip.astro writes it for you):

     <span class="info-tip">
       <button type="button" class="info-tip-btn" popovertarget="tip-size"
               aria-label="About file size" aria-describedby="tip-size"><span aria-hidden="true">i</span></button>
       <span class="info-tip-text" id="tip-size" role="tooltip" popover>Up to 20 MB for each file.</span>
     </span>

   - The message is a native popover, so nothing clips it, one opens at a time, and a tap or
     click anywhere else closes it. This script adds the rest.
   - Tap or click opens it and closes it again. A mouse resting on the "i" for 350ms opens it
     until the pointer leaves both the "i" and the message; a click then keeps it open.
   - Keyboard focus opens it at once, and moving on closes it.
   - Escape closes the message only, not a menu panel or drawer it sits in.
   - It goes under the "i", or above when there is no room, and never off the screen. */
(function () {
  var GAP = 8;
  var EDGE = 16;

  document.querySelectorAll('.info-tip').forEach(function (tip) {
    var button = tip.querySelector('.info-tip-btn');
    var text = tip.querySelector('.info-tip-text');
    if (!button || !text || !text.showPopover) return;
    var held = false;   // opened by a tap, click or the keyboard, so the pointer leaving doesn't close it
    var timer = 0;

    function isOpen() { return text.matches(':popover-open'); }

    function place() {
      var at = button.getBoundingClientRect();
      var bar = document.querySelector('.bottom-bar');
      var bottom = bar ? bar.getBoundingClientRect().top : innerHeight;
      if (at.bottom < 0 || at.top > bottom) return close();
      var left = Math.min(at.left, document.documentElement.clientWidth - EDGE - text.offsetWidth);
      var top = at.bottom + GAP;
      if (top + text.offsetHeight > bottom && at.top - GAP - text.offsetHeight > 0) top = at.top - GAP - text.offsetHeight;
      text.style.margin = '0';
      text.style.inset = top + 'px auto auto ' + Math.max(EDGE, left) + 'px';
    }

    function open(hold) {
      clearTimeout(timer);
      held = held || hold;
      if (isOpen()) return;
      text.showPopover();
      place();
    }
    function close() {
      clearTimeout(timer);
      if (isOpen()) text.hidePopover();
    }

    button.addEventListener('click', function (e) {
      e.preventDefault();   // popovertarget works without this script; with it, this decides
      if (isOpen() && held) close();
      else open(true);
    });
    button.addEventListener('focus', function () { if (button.matches(':focus-visible')) open(true); });
    button.addEventListener('blur', close);

    // A finger also "enters" what it taps, so only a mouse or a pen counts as hovering.
    tip.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      clearTimeout(timer);
      if (!isOpen()) timer = setTimeout(open, 350, false);
    });
    tip.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      clearTimeout(timer);
      // Long enough to cross the gap between the "i" and its message.
      if (!held) timer = setTimeout(close, 200);
    });

    function onKeydown(e) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      close();
    }
    // 'beforetoggle' fires at once; 'toggle' comes a moment later, when a quick Escape could
    // already have closed the panel behind.
    text.addEventListener('beforetoggle', function (e) {
      var opened = e.newState === 'open';
      var each = opened ? 'addEventListener' : 'removeEventListener';
      if (!opened) held = false;
      document[each]('keydown', onKeydown, true);
      window[each]('resize', place);
      window[each]('scroll', place, true);
    });
  });
})();
