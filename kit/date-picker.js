/* Date picker. Plain JavaScript, no dependencies. Pairs with .date-wrap and .date-pop in
   theme.css. A calendar in the kit's style for the browser's own date field:

     <label class="field-label" for="start">Start date</label>
     <div class="date-wrap">
       <input class="field" type="date" id="start" name="start" min="2026-01-01">
     </div>

   - The field stays a real <input type="date">: typing, validation, the visitor's date format
     and the value sent don't change. This adds a button that opens a calendar in a modal
     <dialog>, after the date picker dialog in the ARIA Authoring Practices.
   - Where the script doesn't run, on touch screens, and in Firefox (whose own calendar button
     can't be hidden), the browser's calendar is used instead.
   - Keys in the calendar: arrows move by a day or a week, Home and End to the ends of the week,
     Page Up and Page Down by a month (with Shift, a year), Enter or Space picks, Escape closes.
     In the field, Space, F4 and Alt+Down open it, as they open the browser's.
   - min and max are kept. Picking fires 'input' and 'change' on the field.
   - Month and day names follow <html lang>; the week starts on the visitor's first day.
     Other words: data-text-* on .date-wrap (see TEXT), for a site in another language. */
(function () {
  var TEXT = {
    open: 'Open calendar', choose: 'Choose a date', prevYear: 'Previous year', prevMonth: 'Previous month',
    nextMonth: 'Next month', nextYear: 'Next year', today: 'Today', clear: 'Clear', close: 'Close',
    help: 'Arrow keys move between days. Page Up and Page Down move between months.',
  };
  var count = 0;

  function pad(n, size) { return String(n).padStart(size, '0'); }
  function iso(d) { return pad(d.getFullYear(), 4) + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }
  /** A local date from YYYY-MM-DD, or null. */
  function parse(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!m) return null;
    var d = new Date(2000, m[2] - 1, m[3]);
    d.setFullYear(+m[1], m[2] - 1, +m[3]);
    return d;
  }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  /** The same day n months on, or that month's last day when it is shorter. */
  function addMonths(d, n) {
    var last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0);
    return new Date(last.getFullYear(), last.getMonth(), Math.min(d.getDate(), last.getDate()));
  }
  /** The visitor's first day of the week, 0 for Sunday. */
  function firstDay() {
    try {
      var locale = new Intl.Locale(navigator.language);
      var info = locale.getWeekInfo ? locale.getWeekInfo() : locale.weekInfo;
      return info.firstDay % 7;
    } catch (e) { return 0; }
  }
  function make(tag, attrs, text) {
    var node = document.createElement(tag);
    for (var name in attrs) node.setAttribute(name, attrs[name]);
    if (text) node.textContent = text;
    return node;
  }

  function enhance(wrap) {
    var input = wrap.querySelector('input[type="date"]');
    if (!input || wrap.hasAttribute('data-ready')) return;
    var id = 'date-pop-' + ++count;
    var lang = document.documentElement.lang || navigator.language;
    var full = new Intl.DateTimeFormat(lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var monthYear = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long' });
    var start = firstDay();
    var label = input.labels && input.labels[0] ? input.labels[0].textContent.trim() : input.getAttribute('aria-label') || '';
    var dialog, title, body, nav, clear;
    var current;   // the day that takes the keyboard

    function text(key) { return wrap.getAttribute('data-text-' + key.replace(/[A-Z]/g, '-$&').toLowerCase()) || TEXT[key]; }

    var button = make('button', {
      type: 'button', class: 'date-btn', 'aria-haspopup': 'dialog',
      'aria-label': text('open') + (label ? ': ' + label : ''), title: text('open'),
    });

    function allowed(d) { var v = iso(d); return (!input.min || v >= input.min) && (!input.max || v <= input.max); }
    /** The nearest day within min and max. */
    function clamp(d) {
      if (input.min && iso(d) < input.min) return parse(input.min);
      if (input.max && iso(d) > input.max) return parse(input.max);
      return d;
    }

    function render() {
      var y = current.getFullYear(), m = current.getMonth();
      var name = monthYear.format(current);
      if (title.textContent !== name) title.textContent = name;   // announced only when it changes
      var offset = (new Date(y, m, 1).getDay() - start + 7) % 7;
      var days = new Date(y, m + 1, 0).getDate();
      var today = iso(new Date());
      body.textContent = '';
      for (var week = 0; week < 6; week++) {   // always six rows, so the panel keeps its height
        var row = make('tr', {});
        for (var col = 0; col < 7; col++) {
          var n = week * 7 + col - offset + 1;
          if (n < 1 || n > days) { row.append(make('td', {})); continue; }
          var d = new Date(y, m, n), value = iso(d);
          var cell = make('td', {
            'data-date': value, 'aria-label': full.format(d),
            'aria-selected': String(value === input.value), tabindex: value === iso(current) ? '0' : '-1',
          }, String(n));
          if (value === today) cell.setAttribute('aria-current', 'date');
          if (!allowed(d)) cell.setAttribute('aria-disabled', 'true');
          row.append(cell);
        }
        body.append(row);
      }
      nav.forEach(function (item) {
        item.button.setAttribute('aria-disabled', String(iso(clamp(addMonths(current, item.months))) === iso(current)));
      });
    }
    function go(d, focus) {
      current = clamp(d);
      render();
      if (focus) body.querySelector('[tabindex="0"]').focus();
    }
    function pick(value) {
      if (input.value !== value) {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      dialog.close();
    }

    function build() {
      dialog = make('dialog', { class: 'date-pop', id: id, 'aria-label': text('choose') + (label ? ': ' + label : ''), 'aria-describedby': id + '-help' });
      var head = make('div', { class: 'date-pop-head' });
      title = make('div', { class: 'date-pop-title', id: id + '-title', 'aria-live': 'polite' });
      nav = [['prevYear', -12, '«'], ['prevMonth', -1, '‹'], ['nextMonth', 1, '›'], ['nextYear', 12, '»']].map(function (item) {
        var b = make('button', { type: 'button', class: 'date-pop-nav', 'aria-label': text(item[0]), title: text(item[0]) });
        b.append(make('span', { 'aria-hidden': 'true' }, item[2]));
        b.addEventListener('click', function () { go(addMonths(current, item[1])); });
        return { button: b, months: item[1] };
      });
      head.append(nav[0].button, nav[1].button, title, nav[2].button, nav[3].button);

      var table = make('table', { role: 'grid', 'aria-labelledby': id + '-title' });
      var thead = make('thead', {}), names = make('tr', {});
      for (var i = 0; i < 7; i++) {
        var day = new Date(2026, 1, 1 + start + i);   // 1 February 2026 is a Sunday
        var th = make('th', { scope: 'col' });
        th.append(
          make('span', { 'aria-hidden': 'true' }, day.toLocaleDateString(lang, { weekday: 'short' }).slice(0, 2)),
          make('span', { class: 'date-pop-sr' }, day.toLocaleDateString(lang, { weekday: 'long' })));
        names.append(th);
      }
      thead.append(names);
      body = make('tbody', {});
      table.append(thead, body);

      var foot = make('div', { class: 'date-pop-foot' });
      var today = make('button', { type: 'button', class: 'date-pop-act' }, text('today'));
      today.addEventListener('click', function () { go(new Date(), true); });
      clear = make('button', { type: 'button', class: 'date-pop-act' }, text('clear'));
      clear.addEventListener('click', function () { pick(''); });
      var close = make('button', { type: 'button', class: 'date-pop-act' }, text('close'));
      close.addEventListener('click', function () { dialog.close(); });
      foot.append(today, clear, close);
      dialog.append(head, table, foot, make('p', { id: id + '-help', hidden: '' }, text('help')));
      wrap.append(dialog);

      body.addEventListener('click', function (e) {
        var cell = e.target.closest('[data-date]');
        if (cell && cell.getAttribute('aria-disabled') !== 'true') pick(cell.getAttribute('data-date'));
      });
      body.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var column = (current.getDay() - start + 7) % 7;
        var rtl = getComputedStyle(dialog).direction === 'rtl' ? -1 : 1;
        var to = {
          ArrowLeft: function () { return addDays(current, -rtl); },
          ArrowRight: function () { return addDays(current, rtl); },
          ArrowUp: function () { return addDays(current, -7); },
          ArrowDown: function () { return addDays(current, 7); },
          Home: function () { return addDays(current, -column); },
          End: function () { return addDays(current, 6 - column); },
          PageUp: function () { return addMonths(current, e.shiftKey ? -12 : -1); },
          PageDown: function () { return addMonths(current, e.shiftKey ? 12 : 1); },
        }[e.key];
        if (to) { e.preventDefault(); go(to(), true); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (allowed(current)) pick(iso(current)); }
      });
      // Escape closes the calendar only, not a menu panel or drawer it sits in.
      dialog.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });
      // A press outside the box lands on the dialog's backdrop, which is the dialog itself.
      dialog.addEventListener('click', function (e) {
        if (e.target !== dialog) return;
        var r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
      });
      dialog.addEventListener('close', function () {
        window.removeEventListener('resize', place);
        window.removeEventListener('scroll', place, true);
      });
    }

    /** Under the field, or over it when there is more room there; always inside the window. */
    function place() {
      var f = input.getBoundingClientRect(), gap = 8;
      var w = dialog.offsetWidth, h = dialog.offsetHeight;
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      var rtl = getComputedStyle(wrap).direction === 'rtl';
      var left = rtl ? f.right - w : f.left;
      var top = f.bottom + gap + h > vh && f.top > vh - f.bottom ? f.top - gap - h : f.bottom + gap;
      dialog.style.left = Math.max(gap, Math.min(left, vw - w - gap)) + 'px';
      dialog.style.top = Math.max(gap, Math.min(top, vh - h - gap)) + 'px';
    }

    function open() {
      if (input.disabled || input.readOnly) return;
      if (!dialog) build();
      if (dialog.open) return;
      clear.hidden = input.required;
      current = clamp(parse(input.value) || new Date());
      render();
      dialog.showModal();
      place();
      body.querySelector('[tabindex="0"]').focus({ preventScroll: true });
      window.addEventListener('resize', place);
      window.addEventListener('scroll', place, true);
    }

    button.addEventListener('click', open);
    // The keys that open the browser's calendar open this one, before the browser sees them.
    input.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'F4' || (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp'))) {
        e.preventDefault();
        open();
      }
    }, true);
    function sync() { button.disabled = input.disabled || input.readOnly; }
    new MutationObserver(sync).observe(input, { attributes: true, attributeFilter: ['disabled', 'readonly'] });
    sync();
    input.after(button);
    wrap.setAttribute('data-ready', '');
  }

  // Touch screens keep the system's picker; Firefox keeps its own calendar button.
  if (!('HTMLDialogElement' in window) || matchMedia('(pointer: coarse)').matches || CSS.supports('-moz-appearance', 'none')) return;
  document.querySelectorAll('.date-wrap').forEach(enhance);
})();
