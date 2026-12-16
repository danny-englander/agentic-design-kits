/* Date and time picker. Plain JavaScript, no dependencies. Pairs with .date-wrap and .date-pop in
   theme.css. A popup in the kit's style for the browser's own date and time fields:

     <label class="field-label" for="start">Start date</label>
     <div class="date-wrap">
       <input class="field" type="date" id="start" name="start" min="2026-01-01">
     </div>

   The same wrapper around an <input type="time"> opens columns for the hour, the minute and, where
   the visitor's clock has them, AM and PM.

   - The field stays the browser's: typing, validation, the visitor's format and the value sent
     don't change. This adds a button that opens a modal <dialog>. The calendar follows the date
     picker dialog in the ARIA Authoring Practices; the time columns are listboxes.
   - Where the script doesn't run, on touch screens, and in Firefox (whose own calendar button
     can't be hidden), the browser's popup is used instead; so it is for a time field that takes
     seconds (a step under 60).
   - Keys in the calendar: arrows move by a day or a week, Home and End to the ends of the week,
     Page Up and Page Down by a month (with Shift, a year), Enter or Space picks, Escape closes.
   - Keys in the time columns: Up and Down change the value, Left and Right change column, Home and
     End go to the ends, digits jump to a number, Enter closes, Escape puts the old time back.
   - In the field, Space, F4 and Alt+Down open the popup, as they open the browser's.
   - min, max and a time's step are kept. Choosing fires 'input' and 'change' on the field; a time
     fires 'input' at each choice and 'change' once, on closing.
   - Month and day names follow <html lang>; the first day of the week and the 12 or 24 hour
     clock are the visitor's. Other words: data-text-* on .date-wrap (see TEXT). */
(function () {
  var TEXT = {
    open: 'Open calendar', choose: 'Choose a date', prevYear: 'Previous year', prevMonth: 'Previous month',
    nextMonth: 'Next month', nextYear: 'Next year', today: 'Today', clear: 'Clear', close: 'Close',
    help: 'Arrow keys move between days. Page Up and Page Down move between months.',
    openTime: 'Open time picker', chooseTime: 'Choose a time',
    hour: 'Hour', minute: 'Minute', period: 'AM/PM', now: 'Now',
    helpTime: 'Up and Down change the value. Left and Right move between columns. Escape undoes the change.',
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

  function fire(input, type) { input.dispatchEvent(new Event(type, { bubbles: true })); }
  function action(label, run) {
    var b = make('button', { type: 'button', class: 'date-pop-act' }, label);
    b.addEventListener('click', run);
    return b;
  }
  function footer() {
    var foot = make('div', { class: 'date-pop-foot' });
    foot.append.apply(foot, arguments);
    return foot;
  }

  /** The calendar: a month of days, after the ARIA date picker dialog. */
  function calendar(input, frame, text) {
    var full = new Intl.DateTimeFormat(frame.lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var monthYear = new Intl.DateTimeFormat(frame.lang, { year: 'numeric', month: 'long' });
    var start = firstDay();
    var title, body, nav, clear;
    var current;   // the day that takes the keyboard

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
      for (var week = 0; week * 7 < offset + days; week++) {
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
      frame.place();
      if (focus) body.querySelector('[tabindex="0"]').focus();
    }
    function pick(value) {
      if (input.value !== value) {
        input.value = value;
        fire(input, 'input');
        fire(input, 'change');
      }
      frame.close();
    }

    function build(dialog, id) {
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
          make('span', { 'aria-hidden': 'true' }, day.toLocaleDateString(frame.lang, { weekday: 'short' }).slice(0, 2)),
          make('span', { class: 'date-pop-sr' }, day.toLocaleDateString(frame.lang, { weekday: 'long' })));
        names.append(th);
      }
      thead.append(names);
      body = make('tbody', {});
      table.append(thead, body);

      clear = action(text('clear'), function () { pick(''); });
      dialog.append(head, table, footer(
        action(text('today'), function () { go(new Date(), true); }), clear, action(text('close'), frame.close)));
      body.addEventListener('click', function (e) {
        var cell = e.target.closest('[data-date]');
        if (cell && cell.getAttribute('aria-disabled') !== 'true') pick(cell.getAttribute('data-date'));
      });
      body.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var column = (current.getDay() - start + 7) % 7;
        var rtl = getComputedStyle(body).direction === 'rtl' ? -1 : 1;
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
    }

    return {
      build: build,
      show: function () {
        clear.hidden = input.required;
        current = clamp(parse(input.value) || new Date());
        render();
      },
      focus: function () { body.querySelector('[tabindex="0"]').focus({ preventScroll: true }); },
    };
  }

  /** The time: a listbox for the hour, the minute and, on a 12 hour clock, AM and PM. */
  function clock(input, frame, text) {
    var DAY = 1440;
    var twelve = /^h1[12]$/.test(new Intl.DateTimeFormat(navigator.language, { hour: 'numeric' }).resolvedOptions().hourCycle);
    var columns = [];
    var clear, before, current;   // minutes after midnight
    var times = [];   // which of the day's minutes can be chosen, worked out on opening
    var typed = '', typedAt = 0;

    function minutes(value) { var m = /^(\d{2}):(\d{2})/.exec(value || ''); return m ? m[1] * 60 + +m[2] : null; }
    function value(t) { return pad(Math.floor(t / 60), 2) + ':' + pad(t % 60, 2); }
    function allowed(t) {
      var min = minutes(input.min), max = minutes(input.max), step = (Number(input.step) || 60) / 60;
      if ((t - (min || 0)) % step !== 0) return false;
      if (min !== null && max !== null && min > max) return t >= min || t <= max;   // past midnight
      return (min === null || t >= min) && (max === null || t <= max);
    }
    /** The allowed time nearest to t, among those that pass the test, or null. */
    function nearest(t, test) {
      var best = null;
      for (var i = 0; i < DAY; i++) {
        if (times[i] && (!test || test(i)) && (best === null || Math.abs(i - t) < Math.abs(best - t))) best = i;
      }
      return best;
    }
    var part = {
      hour: function (t) { return twelve ? Math.floor(t / 60) % 12 : Math.floor(t / 60); },
      minute: function (t) { return t % 60; },
      period: function (t) { return t < DAY / 2 ? 0 : 1; },
    };
    /** The time with one part changed, and the minute moved only if it has to be. */
    function withPart(key, n) {
      var h = Math.floor(current / 60), m = current % 60;
      if (key === 'hour') h = twelve ? n + part.period(current) * 12 : n;
      if (key === 'minute') m = n;
      if (key === 'period') h = h % 12 + n * 12;
      return nearest(h * 60 + m, function (t) {
        return key === 'minute' ? t === h * 60 + m : Math.floor(t / 60) === h;
      });
    }

    function render() {
      var chosen = input.value !== '';
      columns.forEach(function (column) {
        column.options.forEach(function (option) {
          var on = option.n === part[column.key](current);
          option.node.setAttribute('aria-selected', String(on && chosen));
          option.node.setAttribute('tabindex', on ? '0' : '-1');
          if (withPart(column.key, option.n) === null) option.node.setAttribute('aria-disabled', 'true');
          else option.node.removeAttribute('aria-disabled');
        });
      });
    }
    function active(column) { return column.list.querySelector('[tabindex="0"]'); }
    /** Bring each column's value to its middle. */
    function centre() {
      columns.forEach(function (column) {
        var node = active(column);
        if (node) column.list.scrollTop = node.offsetTop - (column.list.clientHeight - node.offsetHeight) / 2;
      });
    }
    function set(t) {
      if (t === null) return;
      current = t;
      if (input.value !== value(t)) { input.value = value(t); fire(input, 'input'); }
      render();
      centre();
    }
    function reset(to) { if (input.value !== to) { input.value = to; fire(input, 'input'); } }

    function column(key, options) {
      var list = make('ul', { role: 'listbox', 'aria-label': text(key) });
      var col = { key: key, list: list, options: options.map(function (o) {
        var node = make('li', { role: 'option' }, o.label);
        list.append(node);
        return { n: o.n, node: node };
      }) };
      function choose(i) {
        set(withPart(key, col.options[i].n));
        active(col).focus({ preventScroll: true });
      }
      list.addEventListener('click', function (e) {
        var i = col.options.findIndex(function (o) { return o.node === e.target; });
        if (i >= 0 && e.target.getAttribute('aria-disabled') !== 'true') choose(i);
      });
      list.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var open = [];   // the options that can be chosen
        col.options.forEach(function (o, i) { if (o.node.getAttribute('aria-disabled') !== 'true') open.push(i); });
        var at = open.findIndex(function (i) { return col.options[i].node === e.target; });
        var rtl = getComputedStyle(list).direction === 'rtl';
        if (e.key === 'ArrowDown') choose(open[(at + 1) % open.length]);
        else if (e.key === 'ArrowUp') choose(open[(at - 1 + open.length) % open.length]);
        else if (e.key === 'Home') choose(open[0]);
        else if (e.key === 'End') choose(open[open.length - 1]);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          var next = columns[columns.indexOf(col) + ((e.key === 'ArrowRight') !== rtl ? 1 : -1)];
          typed = '';
          if (next) active(next).focus({ preventScroll: true });
        } else if (e.key === 'Enter' || e.key === ' ') {
          set(current);
          if (e.key === 'Enter') frame.close();
        } else if (/^[\p{L}\d]$/u.test(e.key)) {
          // Typing 3 then 0 finds 30; a for AM.
          typed = Date.now() - typedAt < 800 ? typed + e.key.toLowerCase() : e.key.toLowerCase();
          typedAt = Date.now();
          var found = open.find(function (i) {
            var label = col.options[i].node.textContent.toLowerCase();
            return label.replace(/^0(?=\d)/, '') === typed || label === typed;
          });
          if (found === undefined) found = open.find(function (i) { return col.options[i].node.textContent.toLowerCase().indexOf(typed) === 0; });
          if (found !== undefined) choose(found);
        } else return;
        e.preventDefault();
      });
      columns.push(col);
      var box = make('div', { class: 'date-pop-col' });
      box.append(make('div', { class: 'date-pop-label', 'aria-hidden': 'true' }, text(key)), list);
      return box;
    }

    function range(n, label) { return Array.from({ length: n }, function (_, i) { return { n: i, label: label ? label(i) : pad(i, 2) }; }); }
    function period(h) {
      var parts = new Intl.DateTimeFormat(navigator.language, { hour: 'numeric', hour12: true }).formatToParts(new Date(2026, 0, 1, h));
      var found = parts.find(function (p) { return p.type === 'dayPeriod'; });
      return found ? found.value : h < 12 ? 'AM' : 'PM';
    }

    return {
      build: function (dialog) {
        // Only the minutes the step can land on: 00, 15, 30 and 45 for step="900".
        var step = (Number(input.step) || 60) / 60, base = minutes(input.min) || 0, used = {};
        for (var t = 0; t < DAY; t++) if ((t - base) % step === 0) used[t % 60] = true;
        var row = make('div', { class: 'date-pop-time' });
        row.append(
          column('hour', twelve ? range(12, function (i) { return pad(i || 12, 2); }) : range(24)),
          column('minute', range(60).filter(function (o) { return used[o.n]; })));
        if (twelve) row.append(column('period', range(2, function (i) { return period(i * 12); })));
        clear = action(text('clear'), function () { reset(''); frame.close(); });
        dialog.append(row, footer(
          action(text('now'), function () {
            var now = new Date();
            set(nearest(now.getHours() * 60 + now.getMinutes()));
          }), clear, action(text('close'), frame.close)));
      },
      show: function () {
        clear.hidden = input.required;
        before = input.value;
        for (var t = 0; t < DAY; t++) times[t] = allowed(t);
        var now = new Date(), from = minutes(before);
        current = nearest(from === null ? now.getHours() * 60 + now.getMinutes() : from);
        if (current === null) current = 0;
        render();
      },
      focus: function () { centre(); active(columns[0]).focus({ preventScroll: true }); },
      undo: function () { reset(before); },
      closed: function () { if (input.value !== before) fire(input, 'change'); },
    };
  }

  function enhance(wrap) {
    var input = wrap.querySelector('input[type="date"], input[type="time"]');
    if (!input || wrap.hasAttribute('data-ready')) return;
    var time = input.type === 'time';
    if (time && input.step && !(Number(input.step) % 60 === 0)) return;   // seconds: the browser's own
    var id = 'date-pop-' + ++count;
    var label = input.labels && input.labels[0] ? input.labels[0].textContent.trim() : input.getAttribute('aria-label') || '';
    var dialog;

    function text(key) { return wrap.getAttribute('data-text-' + key.replace(/[A-Z]/g, '-$&').toLowerCase()) || TEXT[key]; }
    function named(key) { return text(key) + (label ? ': ' + label : ''); }

    var button = make('button', {
      type: 'button', class: time ? 'date-btn date-btn--time' : 'date-btn', 'aria-haspopup': 'dialog',
      'aria-label': named(time ? 'openTime' : 'open'), title: text(time ? 'openTime' : 'open'),
    });
    var frame = {
      lang: document.documentElement.lang || navigator.language,
      close: function () { dialog.close(); },
      place: function () { if (dialog.open) place(); },
    };
    var view = (time ? clock : calendar)(input, frame, text);

    function build() {
      dialog = make('dialog', { class: 'date-pop', id: id, 'aria-label': named(time ? 'chooseTime' : 'choose'), 'aria-describedby': id + '-help' });
      view.build(dialog, id);
      dialog.append(make('p', { id: id + '-help', hidden: '' }, text(time ? 'helpTime' : 'help')));
      wrap.append(dialog);
      // Escape closes the popup only, not a menu panel or drawer it sits in.
      dialog.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        if (view.undo) view.undo();
      });
      // A press outside the box lands on the dialog's backdrop, which is the dialog itself.
      dialog.addEventListener('click', function (e) {
        if (e.target !== dialog) return;
        var r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
      });
      dialog.addEventListener('close', function () {
        window.removeEventListener('resize', place);
        window.removeEventListener('scroll', place, true);
        if (view.closed) view.closed();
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
      view.show();
      dialog.showModal();
      place();
      view.focus();
      window.addEventListener('resize', place);
      window.addEventListener('scroll', place, true);
    }

    button.addEventListener('click', open);
    // The keys that open the browser's popup open this one, before the browser sees them.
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
