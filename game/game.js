(function () {
  'use strict';

  var SAVE_KEY = 'shards-at-kestrel-yard-v1';
  var SAVE_VERSION = 1;
  var LANG_KEY = 'shards-at-kestrel-yard-lang';
  var MAX_ACCUSATIONS = 3;
  var CLUES_TO_ACCUSE = 6;
  var HINT_MS = 2400;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // All text is in strings.js, one block per language. This file holds the
  // case: ids, tap areas and the answer.
  var TEXT = window.KESTREL_TEXT;
  var LANGS = TEXT.order;

  // Hit areas are in the scene's 800x800 units. Keep each at least 94 units
  // on both sides: that is 44 px when the scene is 375 px wide.
  var CLUES = [
    { id: 'shards', x: 262, y: 668, w: 266, h: 112 },
    { id: 'floor', x: 30, y: 590, w: 228, h: 200 },
    { id: 'pole', x: 4, y: 130, w: 104, h: 350 },
    { id: 'hatch', x: 110, y: 176, w: 186, h: 180 },
    { id: 'chart', x: 300, y: 186, w: 112, h: 128 },
    { id: 'shelf', x: 436, y: 232, w: 172, h: 176 },
    { id: 'letter', x: 566, y: 436, w: 114, h: 100 },
    { id: 'folder', x: 684, y: 436, w: 112, h: 100 },
    { id: 'glove', x: 560, y: 672, w: 140, h: 116 },
    { id: 'rack', x: 620, y: 244, w: 160, h: 156 },
    { id: 'note', x: 610, y: 56, w: 168, h: 146 }
  ];
  var SUSPECTS = ['odile', 'tomas', 'wren', 'bas'];
  var WEAPONS = ['mallet', 'pole', 'rake', 'hands'];
  var MOTIVES = ['insurance', 'revenge', 'prize', 'flaw'];
  var ANSWER = { who: 'tomas', what: 'pole', why: 'prize' };

  var lang = loadLang();
  var L = TEXT[lang];
  var state = fresh();
  var pick = { who: null, what: null, why: null };
  // Number of correct parts in the last wrong accusation, or null.
  var lastRight = null;
  var currentId = null;
  // What the text panel shows, kept so a language switch can redraw it.
  var caption = { kind: 'idle' };
  var sheetKind = null;
  var returnFocus = null;
  var hintTimer = 0;

  var el = {
    title: document.getElementById('title'),
    room: document.getElementById('room'),
    panel: document.getElementById('panel'),
    count: document.getElementById('count'),
    lives: document.getElementById('lives'),
    spots: document.getElementById('spots'),
    caption: document.getElementById('caption'),
    overlay: document.getElementById('overlay'),
    sheet: document.querySelector('.sheet'),
    sheetTitle: document.getElementById('sheet-title'),
    sheetBody: document.getElementById('sheet-body'),
    sheetClose: document.getElementById('sheet-close'),
    sheetLang: document.getElementById('sheet-lang'),
    barLang: document.getElementById('btn-lang'),
    notebook: document.getElementById('btn-notebook'),
    hint: document.getElementById('btn-hint'),
    accuse: document.getElementById('btn-accuse')
  };

  function fresh() {
    return { v: SAVE_VERSION, found: [], left: MAX_ACCUSATIONS, phase: 'intro' };
  }

  // Players can edit their saves, so take only what fits the case. A save in
  // the game's own localStorage key may predate `v`; it has the same fields.
  function readSave(raw) {
    if (raw && Array.isArray(raw.found) && typeof raw.left === 'number' &&
        ['intro', 'play', 'won', 'cold'].indexOf(raw.phase) !== -1) {
      return {
        v: SAVE_VERSION,
        found: raw.found.filter(function (id, i) { return !!clueById(id) && raw.found.indexOf(id) === i; }),
        left: Math.max(0, Math.min(MAX_ACCUSATIONS, raw.left | 0)),
        phase: raw.phase
      };
    }
    return fresh();
  }

  // The Forkomos save script keeps the save on the player's account on the
  // site, and in localStorage anywhere else. Without it, the game keeps its own.
  async function load() {
    if (window.forkomos) return readSave(await window.forkomos.load());
    try {
      return readSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
    } catch (e) { /* storage blocked or bad data: start fresh */ }
    return fresh();
  }

  function save() {
    if (window.forkomos) {
      // Never throws. A save that is not kept leaves the game playable.
      window.forkomos.save(state).then(function (result) {
        if (!result.saved) console.warn('Progress not saved: ' + result.reason);
      });
      return;
    }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* play on without saving */ }
  }

  // The player's own choice wins. Without one, take the first browser language
  // the game has text for ("ko-KR" matches "ko"), and English after that.
  function loadLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (LANGS.indexOf(saved) !== -1) return saved;
    } catch (e) { /* storage blocked: fall through to the browser's language */ }
    var wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < wanted.length; i++) {
      var code = String(wanted[i]).toLowerCase().split('-')[0];
      if (LANGS.indexOf(code) !== -1) return code;
    }
    return LANGS[0];
  }

  function clueById(id) {
    for (var i = 0; i < CLUES.length; i++) if (CLUES[i].id === id) return CLUES[i];
    return null;
  }

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    for (var k in attrs) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'class') node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  function svg(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  // ---- language ----

  function nextLang() {
    return LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
  }

  // Both small switches list every language and mark the current one. A press
  // moves to the next language in the list.
  function fillLangButton(btn) {
    btn.textContent = '';
    LANGS.forEach(function (code, i) {
      if (i) btn.appendChild(h('span', { 'class': 'sep', 'aria-hidden': 'true', text: '/' }));
      btn.appendChild(h('span', { 'class': code === lang ? 'on' : '', lang: code, text: TEXT[code].short }));
    });
    btn.setAttribute('aria-label', L.ui.switchLanguage(L.name, TEXT[nextLang()].name));
  }

  function applyLang() {
    L = TEXT[lang];
    document.documentElement.lang = lang;
    document.title = L.ui.docTitle;
    el.title.textContent = L.ui.title;
    el.room.setAttribute('aria-label', L.ui.roomLabel);
    el.panel.setAttribute('aria-label', L.ui.panelLabel);
    el.sheetClose.textContent = L.ui.close;
    el.notebook.textContent = L.ui.notebook;
    el.hint.textContent = L.ui.hint;
    fillLangButton(el.barLang);
    fillLangButton(el.sheetLang);
    var nodes = el.spots.querySelectorAll('.spot');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute('aria-label', L.ui.examine(L.clues[nodes[i].getAttribute('data-id')].label));
    }
  }

  // Changes only the words. Found clues, tries, picks and the open sheet stay.
  function setLang(code, focusBack) {
    if (LANGS.indexOf(code) === -1 || code === lang) return;
    lang = code;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* the choice lasts until the page closes */ }
    applyLang();
    render();
    drawCaption();
    if (sheetKind) {
      var top = el.sheetBody.scrollTop;
      fillSheet(sheetKind);
      el.sheetBody.scrollTop = top;
    }
    var back = focusBack && focusBack();
    if (back) back.focus();
  }

  // ---- scene ----

  function buildSpots() {
    CLUES.forEach(function (c) {
      var g = svg('g', { 'class': 'spot', tabindex: '0', role: 'button', 'data-id': c.id });
      var cx = c.x + c.w / 2;
      var cy = c.y + c.h / 2;
      g.appendChild(svg('rect', { 'class': 'hit', x: c.x, y: c.y, width: c.w, height: c.h, rx: 10 }));
      g.appendChild(svg('circle', { 'class': 'ring', cx: cx, cy: cy, r: 46 }));
      var badge = svg('g', { 'class': 'badge', transform: 'translate(' + (c.x + c.w - 20) + ' ' + (c.y + 20) + ')' });
      badge.appendChild(svg('circle', { r: 15, fill: '#1c2a22', stroke: '#5cbf8d', 'stroke-width': 3 }));
      badge.appendChild(svg('path', { d: 'M-7 0l5 5l9-10', fill: 'none', stroke: '#5cbf8d', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      g.appendChild(badge);
      g.addEventListener('click', function () { examine(c.id); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); examine(c.id); }
      });
      el.spots.appendChild(g);
    });
  }

  function examine(id) {
    if (state.phase !== 'play') return;
    var isNew = state.found.indexOf(id) === -1;
    if (isNew) { state.found.push(id); save(); }
    currentId = id;
    render();
    caption = { kind: 'clue', id: id, isNew: isNew, enough: isNew && state.found.length === CLUES_TO_ACCUSE };
    drawCaption();
    el.caption.scrollTop = 0;
  }

  function showIdle() {
    caption = { kind: 'idle' };
    drawCaption();
  }

  function drawCaption() {
    var ui = L.ui;
    var title, text, tag;
    if (caption.kind === 'clue') {
      title = L.clues[caption.id].title;
      text = L.clues[caption.id].text;
      tag = caption.isNew ? ui.tagAdded : ui.tagAlready;
      if (caption.enough) tag += ' ' + ui.tagEnough;
    } else if (caption.kind === 'hintNone') {
      title = ui.hintNoneTitle; text = ui.hintNone;
    } else if (state.phase === 'won') {
      title = ui.idleWonTitle; text = ui.idleWon;
    } else if (state.phase === 'cold') {
      title = ui.idleColdTitle; text = ui.idleCold;
    } else if (state.found.length === 0) {
      title = ui.idleStartTitle; text = ui.idleStart;
    } else {
      title = ui.idleMoreTitle; text = ui.idleMore(state.found.length, CLUES.length);
    }
    el.caption.textContent = '';
    el.caption.appendChild(h('h2', { text: title }));
    // Above the text: on a small phone a long clue scrolls, and this line
    // must not be the part that is out of sight.
    if (tag) el.caption.appendChild(h('span', { 'class': 'tag', text: tag }));
    el.caption.appendChild(h('p', { text: text }));
  }

  function hint() {
    if (state.phase !== 'play') return;
    var missing = CLUES.filter(function (c) { return state.found.indexOf(c.id) === -1; });
    if (!missing.length) {
      caption = { kind: 'hintNone' };
      drawCaption();
      return;
    }
    var target = missing[Math.floor(Math.random() * missing.length)];
    var nodes = el.spots.querySelectorAll('.spot');
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.remove('hinting');
    var node = el.spots.querySelector('[data-id="' + target.id + '"]');
    void node.getBoundingClientRect();
    node.classList.add('hinting');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { node.classList.remove('hinting'); }, HINT_MS);
  }

  function render() {
    var ui = L.ui;
    el.count.textContent = ui.count(state.found.length, CLUES.length);
    el.lives.textContent = '';
    for (var i = 0; i < MAX_ACCUSATIONS; i++) {
      el.lives.appendChild(h('span', { 'class': i < state.left ? '' : 'spent', text: '★' }));
    }
    el.lives.setAttribute('aria-label', ui.livesLabel(state.left));
    var nodes = el.spots.querySelectorAll('.spot');
    for (var j = 0; j < nodes.length; j++) {
      var id = nodes[j].getAttribute('data-id');
      nodes[j].classList.toggle('found', state.found.indexOf(id) !== -1);
      nodes[j].classList.toggle('current', id === currentId);
    }
    var playing = state.phase === 'play';
    el.hint.disabled = !playing;
    el.accuse.textContent = state.phase === 'won' ? ui.playAgain : state.phase === 'cold' ? ui.reopenShort : ui.accuse;
  }

  // ---- sheets ----

  function openSheet(kind) {
    if (el.overlay.hidden) returnFocus = document.activeElement;
    sheetKind = kind;
    fillSheet(kind);
    el.overlay.hidden = false;
    el.sheetBody.scrollTop = 0;
    el.sheet.focus();
  }

  function fillSheet(kind) {
    el.sheetBody.textContent = '';
    el.sheetClose.hidden = kind === 'loading' || kind === 'intro' || kind === 'won' || kind === 'cold';
    // The briefing has its own, larger language buttons.
    el.sheetLang.hidden = kind === 'loading' || kind === 'intro';
    ({ loading: sheetLoading, intro: sheetIntro, notebook: sheetNotebook, accuse: sheetAccuse, won: sheetWon, cold: sheetCold })[kind]();
  }

  function closeSheet() {
    el.overlay.hidden = true;
    sheetKind = null;
    if (returnFocus && returnFocus.focus) returnFocus.focus();
    returnFocus = null;
  }

  // Covers the room until the save has loaded, so nothing can be played or
  // saved over it before then.
  function sheetLoading() {
    el.sheetTitle.textContent = L.ui.title;
    el.sheetBody.appendChild(h('p', { 'class': 'lead', text: L.ui.loading }));
  }

  function sheetIntro() {
    var ui = L.ui;
    el.sheetTitle.textContent = ui.title;
    var b = el.sheetBody;
    b.appendChild(h('p', { 'class': 'kicker', text: ui.subtitle }));
    b.appendChild(h('p', { 'class': 'lead', text: ui.introLead }));
    b.appendChild(h('p', { text: ui.introPeople }));
    b.appendChild(h('p', { text: ui.introRules }));
    var row = h('div', { 'class': 'langs', role: 'group', 'aria-label': ui.language });
    row.appendChild(h('span', { 'class': 'langs-label', 'aria-hidden': 'true', text: ui.language }));
    LANGS.forEach(function (code) {
      var btn = h('button', { type: 'button', lang: code, 'data-lang': code, 'aria-pressed': String(code === lang), text: TEXT[code].name });
      btn.addEventListener('click', function () {
        setLang(code, function () { return el.sheetBody.querySelector('[data-lang="' + code + '"]'); });
      });
      row.appendChild(btn);
    });
    b.appendChild(row);
    var go = h('button', { type: 'button', 'class': 'primary wide', text: ui.begin });
    go.addEventListener('click', function () {
      state.phase = 'play';
      save();
      closeSheet();
      render();
      showIdle();
    });
    b.appendChild(go);
  }

  function sheetNotebook() {
    var ui = L.ui;
    el.sheetTitle.textContent = ui.notebook;
    var b = el.sheetBody;
    if (state.phase === 'won') {
      b.appendChild(h('h3', { text: ui.howItFits }));
      L.solution.forEach(function (t) { b.appendChild(h('p', { text: t })); });
    }
    b.appendChild(h('h3', { text: ui.statements }));
    SUSPECTS.forEach(function (id) {
      var s = L.suspects[id];
      b.appendChild(h('div', { 'class': 'entry' }, [
        h('b', { text: s.name }),
        h('small', { text: s.role }),
        h('span', { text: ' “' + s.says + '”' })
      ]));
    });
    b.appendChild(h('h3', { text: ui.cluesHeading(state.found.length, CLUES.length) }));
    if (!state.found.length) b.appendChild(h('p', { 'class': 'missing', text: ui.notebookEmpty }));
    state.found.forEach(function (id) {
      var c = L.clues[id];
      b.appendChild(h('div', { 'class': 'entry' }, [h('b', { text: c.title }), h('span', { text: c.text })]));
    });
    var missing = CLUES.length - state.found.length;
    if (missing && state.found.length) {
      b.appendChild(h('p', { 'class': 'missing', text: ui.notebookMissing(missing) }));
    }
  }

  function group(legend, name, ids, labelOf) {
    var box = h('div', { 'class': 'choices' });
    ids.forEach(function (id) {
      var input = h('input', { type: 'radio', name: name, value: id });
      if (pick[name] === id) input.checked = true;
      input.addEventListener('change', function () { pick[name] = id; updateSubmit(); });
      box.appendChild(h('label', { 'class': 'choice' }, [input, h('span', { text: labelOf(id) })]));
    });
    return h('fieldset', {}, [h('legend', { text: legend }), box]);
  }

  var submitBtn = null;
  function updateSubmit() {
    if (submitBtn) submitBtn.disabled = !(pick.who && pick.what && pick.why);
  }

  function sheetAccuse() {
    var ui = L.ui;
    el.sheetTitle.textContent = ui.accusation;
    var b = el.sheetBody;
    if (state.found.length < CLUES_TO_ACCUSE) {
      b.appendChild(h('p', { 'class': 'lead', text: ui.notYet(state.found.length) }));
      b.appendChild(h('p', { text: ui.findMore(CLUES_TO_ACCUSE - state.found.length) }));
      return;
    }
    if (lastRight !== null) b.appendChild(h('p', { 'class': 'verdict', role: 'alert', text: ui.verdict(lastRight) }));
    b.appendChild(h('p', { text: ui.accusationsLeft(state.left) }));
    b.appendChild(group(ui.askWho, 'who', SUSPECTS, function (id) { return L.suspects[id].name; }));
    b.appendChild(group(ui.askWhat, 'what', WEAPONS, function (id) { return L.weapons[id]; }));
    b.appendChild(group(ui.askWhy, 'why', MOTIVES, function (id) { return L.motives[id]; }));
    submitBtn = h('button', { type: 'button', 'class': 'primary wide', text: ui.submit });
    submitBtn.addEventListener('click', accuse);
    b.appendChild(submitBtn);
    updateSubmit();
  }

  function accuse() {
    if (state.phase !== 'play' || !(pick.who && pick.what && pick.why)) return;
    var right = 0;
    ['who', 'what', 'why'].forEach(function (k) { if (pick[k] === ANSWER[k]) right++; });
    if (right === 3) {
      state.phase = 'won';
      state.found = CLUES.map(function (c) { return c.id; }).filter(function (id) { return state.found.indexOf(id) !== -1; });
      lastRight = null;
      save();
      render();
      showIdle();
      openSheet('won');
      return;
    }
    state.left -= 1;
    if (state.left <= 0) {
      state.phase = 'cold';
      lastRight = null;
      save();
      render();
      showIdle();
      openSheet('cold');
      return;
    }
    lastRight = right;
    save();
    render();
    openSheet('accuse');
  }

  function sheetWon() {
    var ui = L.ui;
    el.sheetTitle.textContent = ui.wonTitle;
    var b = el.sheetBody;
    var stars = '';
    for (var i = 0; i < MAX_ACCUSATIONS; i++) stars += i < state.left ? '★' : '☆';
    b.appendChild(h('p', { 'class': 'stars', role: 'img', 'aria-label': ui.starsLabel(state.left, MAX_ACCUSATIONS), text: stars }));
    b.appendChild(h('p', { 'class': 'lead serif', text: ui.wonLead(L.ranks[state.left], state.found.length, CLUES.length) }));
    L.solution.forEach(function (t) { b.appendChild(h('p', { text: t })); });
    b.appendChild(endButtons());
  }

  function sheetCold() {
    var ui = L.ui;
    el.sheetTitle.textContent = ui.coldTitle;
    var b = el.sheetBody;
    b.appendChild(h('p', { 'class': 'lead', text: ui.coldLead }));
    b.appendChild(h('p', { text: ui.coldBody }));
    b.appendChild(endButtons());
  }

  function endButtons() {
    var again = h('button', { type: 'button', 'class': 'primary wide', text: state.phase === 'won' ? L.ui.playAgain : L.ui.reopen });
    again.addEventListener('click', restart);
    var look = h('button', { type: 'button', 'class': 'wide', text: L.ui.lookAtRoom });
    look.addEventListener('click', closeSheet);
    return h('div', {}, [again, look]);
  }

  function restart() {
    state = fresh();
    pick = { who: null, what: null, why: null };
    lastRight = null;
    currentId = null;
    save();
    render();
    showIdle();
    returnFocus = null;
    openSheet('intro');
  }

  // ---- wiring ----

  el.notebook.addEventListener('click', function () { openSheet('notebook'); });
  el.hint.addEventListener('click', hint);
  el.accuse.addEventListener('click', function () {
    if (state.phase === 'play') openSheet('accuse');
    else restart();
  });
  el.barLang.addEventListener('click', function () { setLang(nextLang(), function () { return el.barLang; }); });
  el.sheetLang.addEventListener('click', function () { setLang(nextLang(), function () { return el.sheetLang; }); });
  el.sheetClose.addEventListener('click', closeSheet);
  el.overlay.addEventListener('click', function (ev) {
    if (ev.target === el.overlay && !el.sheetClose.hidden) closeSheet();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var k = ev.key.toLowerCase();
    if (k === 'l') { setLang(nextLang()); return; }
    if (!el.overlay.hidden) {
      if (ev.key === 'Escape' && !el.sheetClose.hidden) closeSheet();
      if (ev.key === 'Tab') trapTab(ev);
      return;
    }
    if (k === 'n') openSheet('notebook');
    else if (k === 'h') hint();
    else if (k === 'a' && state.phase === 'play') openSheet('accuse');
  });

  function trapTab(ev) {
    var items = el.sheet.querySelectorAll('button:not([hidden]):not(:disabled), input');
    if (!items.length) { ev.preventDefault(); return; }
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    if (!el.sheet.contains(active) || active === el.sheet) {
      ev.preventDefault();
      (ev.shiftKey ? last : first).focus();
    } else if (ev.shiftKey && active === first) {
      ev.preventDefault(); last.focus();
    } else if (!ev.shiftKey && active === last) {
      ev.preventDefault(); first.focus();
    }
  }

  // A language with a missing text would show "undefined" somewhere late in
  // the game. Say so at once instead.
  var problems = window.KESTREL_TEXT_CHECK();
  if (problems.length) console.error('Text check failed:\n' + problems.join('\n'));

  // No timeout on the load: a game that starts over while it waits replaces
  // the player's save.
  async function start() {
    state = await load();
    render();
    showIdle();
    // Swap the loading sheet without moving focus: the site's frame refuses
    // focus() that does not follow a tap or key press.
    if (state.phase === 'intro') {
      sheetKind = 'intro';
      fillSheet('intro');
    } else {
      el.overlay.hidden = true;
      sheetKind = null;
      returnFocus = null;
    }
  }

  buildSpots();
  applyLang();
  render();
  showIdle();
  openSheet('loading');
  start();
}());
