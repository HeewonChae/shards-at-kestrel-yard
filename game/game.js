(function () {
  'use strict';

  var SAVE_KEY = 'shards-at-kestrel-yard-v1';
  var MAX_ACCUSATIONS = 3;
  var CLUES_TO_ACCUSE = 6;
  var HINT_MS = 2400;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Hit areas are in the scene's 800x800 units. Keep each at least 94 units
  // on both sides: that is 44 px when the scene is 375 px wide.
  var CLUES = [
    { id: 'shards', x: 262, y: 668, w: 266, h: 112, label: 'the broken vase', title: 'The Heron Vase',
      text: 'Even walls, a clean ring, well fired: a sound pot, not one that cracked by itself. One shoulder shard carries a crescent-shaped dent with a fleck of green enamel pressed into it. The vase was struck. There is no ash or soot on any piece.' },
    { id: 'floor', x: 30, y: 590, w: 228, h: 200, label: 'the floor', title: 'The washed floor',
      text: 'Odile washed the boards with slip water at six, and it dried into a pale film that takes every footprint. One track comes in from the door and stops three paces short of the plinth: Odile, this morning. Nobody stood near the vase after six.' },
    { id: 'pole', x: 4, y: 130, w: 104, h: 350, label: 'the long pole', title: 'The window pole',
      text: 'It belongs on the two hooks under the high window. Instead it leans here by the hatch. The green enamel on its brass hook is freshly chipped, and the grip has a smear of blue glaze, still tacky. It is taller than a door and reaches a long way.' },
    { id: 'hatch', x: 110, y: 176, w: 186, h: 180, label: 'the hatch', title: 'The kiln room hatch',
      text: 'A serving hatch into the kiln room, about three paces from the plinth. The sill has a fresh scrape, as if something long rested and slid on it, and a blue thumbprint beside it. The kiln room has its own door to the yard.' },
    { id: 'chart', x: 300, y: 186, w: 112, h: 128, label: 'the chart recorder', title: 'The kiln chart',
      text: 'The recorder draws last night\'s firing on a paper disc. The line is smooth except for one sharp jolt at 8:50 pm, as if something heavy hit the floorboards. The recorder is bolted to the same boards the plinth stands on.' },
    { id: 'shelf', x: 436, y: 232, w: 172, h: 176, label: 'the glaze shelf', title: 'The glaze shelf',
      text: 'Ilse\'s and Odile\'s tubs are whites and ash greens. The only blue in the building is one bucket of cobalt, labelled "T. REYK - TIDE JARS". Its lid is off, with fresh blue drips down the side.' },
    { id: 'letter', x: 566, y: 436, w: 114, h: 100, label: 'the letter', title: 'A letter on the desk',
      text: 'From the Harbour Prize committee: "Two finalists remain, I. Varga (Heron Vase) and T. Reyk (Tide Jars). Judging is at noon tomorrow. A finalist with no piece on the plinth is withdrawn, and the prize and the museum commission go to the other."' },
    { id: 'folder', x: 684, y: 436, w: 112, h: 100, label: 'the folder', title: 'The insurance folder',
      text: 'Bas\'s paperwork for insuring the vase. The form is filled in, but the cover line reads "In force from noon on the day of judging." Last night the vase was not insured for a penny. Nobody gets paid for these shards.' },
    { id: 'glove', x: 560, y: 672, w: 140, h: 116, label: 'the glove', title: 'A grey glove',
      text: 'Kid leather, monogrammed W.O. It is stuck down under the dried slip film, and the film over it is unbroken. It was already on the floor when Odile washed at six, so it was dropped during the afternoon.' },
    { id: 'rack', x: 620, y: 244, w: 160, h: 156, label: 'the tool rack', title: 'The tool rack',
      text: 'The wedging mallet hangs in its place with a cobweb running from head to peg: nobody has lifted it in days. The kiln rake is furred with grey ash that comes off on a fingertip, and it is no longer than a forearm.' },
    { id: 'note', x: 610, y: 56, w: 168, h: 146, label: 'the pinboard', title: 'A note on the pinboard',
      text: 'Ilse\'s handwriting: "Odile, we must talk about your future here." It reads like a dismissal until you unfold the rest: "I want your name on the door next to mine by spring. Say yes." Dated yesterday, and already opened.' }
  ];

  var SUSPECTS = [
    { id: 'odile', name: 'Odile Brandt', role: 'Apprentice',
      says: 'I washed the floor at six, locked the showroom and went home. I unlocked at seven this morning, saw the pieces and did not go a step closer.' },
    { id: 'tomas', name: 'Tomas Reyk', role: 'Potter who shares the studio',
      says: 'I was in the kiln room until nine, alone, glazing and loading my jars. Then I left by the yard door. I never set foot in the showroom.' },
    { id: 'wren', name: 'Wren Okafor', role: 'Gallery owner',
      says: 'I came by in the afternoon to look at the vase and left before six. I lost a glove somewhere yesterday, come to think of it.' },
    { id: 'bas', name: 'Bas Varga', role: 'Ilse\'s nephew, keeps the books',
      says: 'I brought the insurance forms over after lunch and left them on the desk. I was at the quiz at the Anchor from eight until closing.' }
  ];
  var WEAPONS = [
    { id: 'mallet', name: 'The wedging mallet' },
    { id: 'pole', name: 'The window pole' },
    { id: 'rake', name: 'The kiln rake' },
    { id: 'hands', name: 'A push by hand' }
  ];
  var MOTIVES = [
    { id: 'insurance', name: 'To collect the insurance' },
    { id: 'revenge', name: 'Revenge for being dismissed' },
    { id: 'prize', name: 'To win the Harbour Prize by default' },
    { id: 'flaw', name: 'To hide a flaw in the vase' }
  ];
  var ANSWER = { who: 'tomas', what: 'pole', why: 'prize' };

  var RANKS = ['', 'Got there in the end', 'Sharp eye', 'Flawless casework'];

  var state = load();
  var pick = { who: null, what: null, why: null };
  var lastVerdict = '';
  var currentId = null;
  var sheetKind = null;
  var returnFocus = null;
  var hintTimer = 0;

  var el = {
    count: document.getElementById('count'),
    lives: document.getElementById('lives'),
    spots: document.getElementById('spots'),
    caption: document.getElementById('caption'),
    overlay: document.getElementById('overlay'),
    sheet: document.querySelector('.sheet'),
    sheetTitle: document.getElementById('sheet-title'),
    sheetBody: document.getElementById('sheet-body'),
    sheetClose: document.getElementById('sheet-close'),
    notebook: document.getElementById('btn-notebook'),
    hint: document.getElementById('btn-hint'),
    accuse: document.getElementById('btn-accuse')
  };

  function fresh() {
    return { found: [], left: MAX_ACCUSATIONS, phase: 'intro' };
  }

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (raw && Array.isArray(raw.found) && typeof raw.left === 'number' &&
          ['intro', 'play', 'won', 'cold'].indexOf(raw.phase) !== -1) {
        raw.found = raw.found.filter(function (id) { return !!clueById(id); });
        raw.left = Math.max(0, Math.min(MAX_ACCUSATIONS, raw.left | 0));
        return raw;
      }
    } catch (e) { /* storage blocked or bad data: start fresh */ }
    return fresh();
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* play on without saving */ }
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

  // ---- scene ----

  function buildSpots() {
    CLUES.forEach(function (c) {
      var g = svg('g', { 'class': 'spot', tabindex: '0', role: 'button', 'data-id': c.id, 'aria-label': 'Examine ' + c.label });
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
    showClue(clueById(id), isNew);
  }

  function showClue(c, isNew) {
    el.caption.textContent = '';
    el.caption.appendChild(h('h2', { text: c.title }));
    el.caption.appendChild(h('p', { text: c.text }));
    var left = CLUES_TO_ACCUSE - state.found.length;
    var tag = isNew ? 'Added to the notebook.' : 'Already in the notebook.';
    if (isNew && left === 0) tag += ' You have enough to make an accusation.';
    el.caption.appendChild(h('span', { 'class': 'tag', text: tag }));
    el.caption.scrollTop = 0;
  }

  function showIdle() {
    el.caption.textContent = '';
    var msg;
    if (state.phase === 'won') msg = ['Case closed', 'Tomas Reyk broke the Heron Vase. Open the notebook to read the casework again.'];
    else if (state.phase === 'cold') msg = ['Case gone cold', 'Three wrong accusations. Reopen the case to try again.'];
    else if (state.found.length === 0) msg = ['Look around', 'Tap or click anything in the room that looks out of place. Every clue goes into your notebook.'];
    else msg = ['Keep looking', 'You have ' + state.found.length + ' of ' + CLUES.length + ' clues. Read them in the notebook, then accuse when the pieces fit.'];
    el.caption.appendChild(h('h2', { text: msg[0] }));
    el.caption.appendChild(h('p', { text: msg[1] }));
  }

  function hint() {
    if (state.phase !== 'play') return;
    var missing = CLUES.filter(function (c) { return state.found.indexOf(c.id) === -1; });
    if (!missing.length) {
      el.caption.textContent = '';
      el.caption.appendChild(h('h2', { text: 'Nothing left to find' }));
      el.caption.appendChild(h('p', { text: 'Every clue in the room is in your notebook. The answer is in how they fit together.' }));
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
    el.count.textContent = 'Clues ' + state.found.length + '/' + CLUES.length;
    el.lives.textContent = '';
    for (var i = 0; i < MAX_ACCUSATIONS; i++) {
      el.lives.appendChild(h('span', { 'class': i < state.left ? '' : 'spent', text: '★' }));
    }
    el.lives.setAttribute('aria-label', state.left + ' accusation' + (state.left === 1 ? '' : 's') + ' left');
    var nodes = el.spots.querySelectorAll('.spot');
    for (var j = 0; j < nodes.length; j++) {
      var id = nodes[j].getAttribute('data-id');
      nodes[j].classList.toggle('found', state.found.indexOf(id) !== -1);
      nodes[j].classList.toggle('current', id === currentId);
    }
    var playing = state.phase === 'play';
    el.hint.disabled = !playing;
    el.accuse.textContent = state.phase === 'won' ? 'Play again' : state.phase === 'cold' ? 'Reopen case' : 'Accuse';
  }

  // ---- sheets ----

  function openSheet(kind) {
    if (el.overlay.hidden) returnFocus = document.activeElement;
    sheetKind = kind;
    el.sheetBody.textContent = '';
    el.sheetClose.hidden = kind === 'intro' || kind === 'won' || kind === 'cold';
    ({ intro: sheetIntro, notebook: sheetNotebook, accuse: sheetAccuse, won: sheetWon, cold: sheetCold })[kind]();
    el.overlay.hidden = false;
    el.sheetBody.scrollTop = 0;
    el.sheet.focus();
  }

  function closeSheet() {
    el.overlay.hidden = true;
    sheetKind = null;
    if (returnFocus && returnFocus.focus) returnFocus.focus();
    returnFocus = null;
  }

  function sheetIntro() {
    el.sheetTitle.textContent = 'Shards at Kestrel Yard';
    var b = el.sheetBody;
    b.appendChild(h('p', { 'class': 'lead', text: 'Kestrel Yard Pottery, 7:20 in the morning. Ilse Varga\'s Heron Vase was due on its plinth for the Harbour Prize judging at noon. It is on the showroom floor in pieces.' }));
    b.appendChild(h('p', { text: 'Ilse was on the night train home from a fair. Four people were in or near the building yesterday, and each has told you where they were.' }));
    b.appendChild(h('p', { text: 'Examine the room, read your notebook, then name who broke the vase, with what, and why. You may accuse three times. After that the case goes cold.' }));
    var go = h('button', { type: 'button', 'class': 'primary wide', text: 'Begin the investigation' });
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
    el.sheetTitle.textContent = 'Notebook';
    var b = el.sheetBody;
    if (state.phase === 'won') {
      b.appendChild(h('h3', { text: 'How it fits' }));
      solutionParagraphs().forEach(function (t) { b.appendChild(h('p', { text: t })); });
    }
    b.appendChild(h('h3', { text: 'Statements' }));
    SUSPECTS.forEach(function (s) {
      b.appendChild(h('div', { 'class': 'entry' }, [
        h('b', { text: s.name }),
        h('small', { text: s.role }),
        h('span', { text: ' “' + s.says + '”' })
      ]));
    });
    b.appendChild(h('h3', { text: 'Clues (' + state.found.length + ' of ' + CLUES.length + ')' }));
    if (!state.found.length) b.appendChild(h('p', { 'class': 'missing', text: 'Nothing yet. Close the notebook and examine the room.' }));
    state.found.forEach(function (id) {
      var c = clueById(id);
      b.appendChild(h('div', { 'class': 'entry' }, [h('b', { text: c.title }), h('span', { text: c.text })]));
    });
    var missing = CLUES.length - state.found.length;
    if (missing && state.found.length) {
      b.appendChild(h('p', { 'class': 'missing', text: missing + ' more to find in the room. The Hint button points at one.' }));
    }
  }

  function group(legend, name, options) {
    var box = h('div', { 'class': 'choices' });
    options.forEach(function (o) {
      var input = h('input', { type: 'radio', name: name, value: o.id });
      if (pick[name] === o.id) input.checked = true;
      input.addEventListener('change', function () { pick[name] = o.id; updateSubmit(); });
      box.appendChild(h('label', { 'class': 'choice' }, [input, h('span', { text: o.name })]));
    });
    return h('fieldset', {}, [h('legend', { text: legend }), box]);
  }

  var submitBtn = null;
  function updateSubmit() {
    if (submitBtn) submitBtn.disabled = !(pick.who && pick.what && pick.why);
  }

  function sheetAccuse() {
    el.sheetTitle.textContent = 'Accusation';
    var b = el.sheetBody;
    if (state.found.length < CLUES_TO_ACCUSE) {
      var need = CLUES_TO_ACCUSE - state.found.length;
      b.appendChild(h('p', { 'class': 'lead', text: 'Not yet. Nobody will listen to an accusation built on ' + state.found.length + ' clue' + (state.found.length === 1 ? '' : 's') + '.' }));
      b.appendChild(h('p', { text: 'Find ' + need + ' more in the room first.' }));
      return;
    }
    if (lastVerdict) b.appendChild(h('p', { 'class': 'verdict', role: 'alert', text: lastVerdict }));
    b.appendChild(h('p', { text: 'Accusations left: ' + state.left + '. A wrong one costs you one.' }));
    b.appendChild(group('Who broke the vase?', 'who', SUSPECTS));
    b.appendChild(group('With what?', 'what', WEAPONS));
    b.appendChild(group('Why?', 'why', MOTIVES));
    submitBtn = h('button', { type: 'button', 'class': 'primary wide', text: 'Make the accusation' });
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
      lastVerdict = '';
      save();
      render();
      showIdle();
      openSheet('won');
      return;
    }
    state.left -= 1;
    if (state.left <= 0) {
      state.phase = 'cold';
      lastVerdict = '';
      save();
      render();
      showIdle();
      openSheet('cold');
      return;
    }
    lastVerdict = 'That does not hold up. ' + (right === 0 ? 'None' : right === 1 ? 'Only one' : 'Two') +
      ' of the three parts ' + (right === 1 ? 'fits' : 'fit') + ' the evidence.';
    save();
    render();
    openSheet('accuse');
  }

  function solutionParagraphs() {
    return [
      'Tomas Reyk broke the Heron Vase with the window pole, to win the Harbour Prize by default.',
      'The washed floor shows nobody came within three paces of the plinth after six, so the vase was struck from a distance. Only the window pole reaches that far. It was off its hooks, and the chip in its green enamel matches the fleck in the dent on the shards. The mallet was cobwebbed and the short kiln rake would have left ash.',
      'The pole was worked through the hatch: the sill is scraped and carries a blue thumbprint, and the grip is smeared with wet cobalt. Tomas is the only one who uses blue. The kiln chart puts the crash at 8:50 pm, when by his own statement he was alone in the kiln room. "I never set foot in the showroom" was true. He did not need to.',
      'The committee\'s letter gives the reason: a finalist with nothing on the plinth is withdrawn, and the prize goes to the other finalist, T. Reyk.',
      'The rest led nowhere. The glove lay under the unbroken film, so it was dropped before six. The insurance was not in force until noon. Ilse\'s note to Odile was an offer of partnership, not a dismissal.'
    ];
  }

  function sheetWon() {
    el.sheetTitle.textContent = 'Case closed';
    var b = el.sheetBody;
    var stars = '';
    for (var i = 0; i < MAX_ACCUSATIONS; i++) stars += i < state.left ? '★' : '☆';
    b.appendChild(h('p', { 'class': 'stars', 'aria-label': state.left + ' of ' + MAX_ACCUSATIONS + ' stars', text: stars }));
    b.appendChild(h('p', { 'class': 'lead serif', text: RANKS[state.left] + '. You found ' + state.found.length + ' of ' + CLUES.length + ' clues.' }));
    solutionParagraphs().forEach(function (t) { b.appendChild(h('p', { text: t })); });
    b.appendChild(endButtons());
  }

  function sheetCold() {
    el.sheetTitle.textContent = 'The case goes cold';
    var b = el.sheetBody;
    b.appendChild(h('p', { 'class': 'lead', text: 'Three accusations, and none of them held. Ilse thanks you for your time and sweeps up the shards herself.' }));
    b.appendChild(h('p', { text: 'The answer is still in the room. Reopen the case and read the clues against the four statements: one of them is true in a way its speaker did not intend.' }));
    b.appendChild(endButtons());
  }

  function endButtons() {
    var again = h('button', { type: 'button', 'class': 'primary wide', text: state.phase === 'won' ? 'Play again' : 'Reopen the case' });
    again.addEventListener('click', restart);
    var look = h('button', { type: 'button', 'class': 'wide', text: 'Look at the room' });
    look.addEventListener('click', closeSheet);
    return h('div', {}, [again, look]);
  }

  function restart() {
    state = fresh();
    pick = { who: null, what: null, why: null };
    lastVerdict = '';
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
  el.sheetClose.addEventListener('click', closeSheet);
  el.overlay.addEventListener('click', function (ev) {
    if (ev.target === el.overlay && !el.sheetClose.hidden) closeSheet();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (!el.overlay.hidden) {
      if (ev.key === 'Escape' && !el.sheetClose.hidden) closeSheet();
      if (ev.key === 'Tab') trapTab(ev);
      return;
    }
    var k = ev.key.toLowerCase();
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

  buildSpots();
  render();
  showIdle();
  if (state.phase === 'intro') openSheet('intro');
}());
