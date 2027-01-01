/* Pythomon — Codex: the 54-lesson reader, the long story and the practice
   launcher. Preact + htm, outside the game canvas, like AI settings. */
import { h, render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import htm from 'htm';

const html = htm.bind(h);
const ROOT_ID = 'codex-root';

let active = false;
let closeResolve = null;
let root = null;

function stateMark(id) {
  if (PM.curriculum.done(id)) return 'DONE';
  if (PM.curriculum.seen(id)) return 'SEEN';
  return 'NEW';
}

function LessonButton({ lesson, selected, onSelect }) {
  const mark = stateMark(lesson.id);
  const cls = ['codex-item'];
  if (selected) cls.push('is-active');
  if (mark === 'DONE') cls.push('is-done');
  return html`
    <button type="button" class=${cls.join(' ')} onClick=${() => onSelect(lesson.id)}>
      <span class="codex-item-id">${lesson.id}</span>
      <span class="codex-item-title">${lesson.title}</span>
      <span class="codex-item-mark">${mark === 'DONE' ? '✓' : mark === 'SEEN' ? '·' : ''}</span>
    </button>
  `;
}

function RichText({ text }) {
  const parts = String(text).split(/(`[^`]+`)/g);
  return html`<p class="codex-story-p">${parts.map((part, i) => (
    part.startsWith('`') && part.endsWith('`')
      ? html`<code key=${i}>${part.slice(1, -1)}</code>`
      : part
  ))}</p>`;
}

function Lessons({ selected, setSelected }) {
  const lesson = PM.curriculum.lesson(selected) || PM.curriculum.LIST[0];
  const unlocked = PM.curriculum.unlocked(lesson.id);

  useEffect(() => {
    PM.curriculum.markSeen(lesson.id);
  }, [lesson.id]);

  let lastPart = -1;
  let lastRegion = '';
  const rows = [];

  PM.curriculum.LIST.forEach(function (item) {
    if (item.part !== lastPart) {
      lastPart = item.part;
      const part = PM.curriculum.PARTS[item.part];
      rows.push(html`<div class="codex-part" key=${'p' + item.part}>${part.id} · ${part.title}</div>`);
    }
    if (item.region !== lastRegion) {
      lastRegion = item.region;
      const region = PM.curriculum.region(item.region);
      const done = PM.curriculum.regionDone(item.region);
      rows.push(html`
        <div class="codex-region" key=${'r' + item.region}>
          <span>${region.n}. ${region.name}</span>
          <span>${done}/3</span>
        </div>
      `);
    }
    rows.push(html`
      <${LessonButton}
        key=${item.id}
        lesson=${item}
        selected=${item.id === lesson.id}
        onSelect=${setSelected}
      />
    `);
  });

  return html`
    <div class="codex-body">
      <nav class="codex-list" aria-label="Lessons">${rows}</nav>
      <article class="codex-pane">
        <p class="codex-kicker">${lesson.id} · ${lesson.regionName} · ${lesson.tier.toUpperCase()}</p>
        <h3 class="codex-h1">${lesson.title}</h3>
        <p class="codex-can"><span>YOU CAN</span> ${lesson.can}</p>

        <p class="codex-label">THE IDEA</p>
        <p class="codex-idea">${lesson.idea}</p>

        <p class="codex-label">EXAMPLE</p>
        <pre class="codex-code"><code>${lesson.example}</code></pre>

        <p class="codex-label">COMMON SLIP</p>
        <p class="codex-slip">${lesson.slip}</p>

        <p class="codex-label">TRY THIS</p>
        <p class="codex-try">${lesson.tryThis}</p>

        <div class="codex-actions">
          <button
            type="button"
            class="codex-practice"
            disabled=${!unlocked}
            onClick=${() => { if (unlocked) PM.codex._practise(lesson.id); }}
          >
            ${unlocked ? 'PRACTISE THIS LESSON' : 'FINISH THE PREVIOUS LESSON'}
          </button>
          <button type="button" class="codex-close" onClick=${() => PM.codex.close()}>CLOSE</button>
        </div>
        ${!unlocked ? html`<p class="codex-locked">Reading is open. Practice opens one lesson at a time.</p>` : null}
      </article>
    </div>
  `;
}

function Story({ selected, setSelected }) {
  const chapters = (PM.story && PM.story.chapters) || [];
  const chapter = chapters.filter((c) => c.id === selected)[0] || chapters[0];
  if (!chapter) {
    return html`<div class="codex-body"><article class="codex-pane"><p class="codex-idea">The story is not loaded.</p></article></div>`;
  }

  let lastAct = '';
  const rows = [];
  chapters.forEach(function (c) {
    if (c.act !== lastAct) {
      lastAct = c.act;
      rows.push(html`<div class="codex-part" key=${'a' + c.act}>${c.act}</div>`);
    }
    const cls = ['codex-item'];
    if (c.id === chapter.id) cls.push('is-active');
    rows.push(html`
      <button type="button" class=${cls.join(' ')} key=${c.id} onClick=${() => setSelected(c.id)}>
        <span class="codex-item-id">${c.number === 0 ? 'PRO' : c.number === 19 ? 'EPI' : String(c.number).padStart(2, '0')}</span>
        <span class="codex-item-title">${c.title}</span>
        <span class="codex-item-mark"></span>
      </button>
    `);
  });

  return html`
    <div class="codex-body">
      <nav class="codex-list" aria-label="Story chapters">${rows}</nav>
      <article class="codex-pane">
        <p class="codex-kicker">${chapter.act.toUpperCase()}</p>
        <h3 class="codex-h1">${chapter.title}</h3>
        ${chapter.body.map((paragraph, i) => html`<${RichText} key=${i} text=${paragraph} />`)}
        <div class="codex-actions">
          <button type="button" class="codex-close" onClick=${() => PM.codex.close()}>CLOSE</button>
        </div>
      </article>
    </div>
  `;
}

function SkillTree({ selected, setSelected, onOpenLesson }) {
  const lesson = PM.curriculum.lesson(selected) || PM.curriculum.LIST[0];
  const mark = stateMark(lesson.id);
  const unlocked = PM.curriculum.unlocked(lesson.id);

  let lastPart = -1;
  let lastRegion = '';
  const rows = [];

  PM.curriculum.LIST.forEach(function (item) {
    if (item.part !== lastPart) {
      lastPart = item.part;
      const part = PM.curriculum.PARTS[item.part];
      rows.push(html`<div class="codex-part" key=${'sp' + item.part}>${part.id} · ${part.title}</div>`);
    }
    if (item.region !== lastRegion) {
      lastRegion = item.region;
      const region = PM.curriculum.region(item.region);
      rows.push(html`
        <div class="codex-region" key=${'sr' + item.region}>
          <span>${region.n}. ${region.name}</span>
          <span>${PM.curriculum.regionDone(item.region)}/3</span>
        </div>
      `);
    }
    const cls = ['codex-item'];
    if (item.id === lesson.id) cls.push('is-active');
    if (stateMark(item.id) === 'DONE') cls.push('is-done');
    rows.push(html`
      <button type="button" class=${cls.join(' ')} key=${item.id} onClick=${() => setSelected(item.id)}>
        <span class="codex-item-id">${item.id}</span>
        <span class="codex-item-title">${item.title}</span>
        <span class="codex-item-mark">${stateMark(item.id) === 'DONE' ? '✓' : stateMark(item.id) === 'SEEN' ? '·' : ''}</span>
      </button>
    `);
  });

  return html`
    <div class="codex-body">
      <nav class="codex-list" aria-label="Skill tree">${rows}</nav>
      <article class="codex-pane">
        <p class="codex-kicker">SKILL ${lesson.id} · ${lesson.regionName} · ${mark}</p>
        <h3 class="codex-h1">${lesson.title}</h3>
        <p class="codex-can"><span>YOU CAN</span> ${lesson.can}</p>
        <p class="codex-label">THE SKILL</p>
        <p class="codex-idea">${lesson.idea}</p>
        <p class="codex-label">DRILL</p>
        <p class="codex-try">Three questions: one prediction, one completion, one program. Two correct answers secure the skill.</p>
        <div class="codex-actions">
          <button
            type="button"
            class="codex-practice"
            disabled=${!unlocked}
            onClick=${() => { if (unlocked) PM.codex._drill(lesson.id); }}
          >${unlocked ? 'START DRILL' : 'FINISH THE PREVIOUS SKILL'}</button>
          <button type="button" class="codex-close" onClick=${() => onOpenLesson(lesson.id)}>READ LESSON</button>
          <button type="button" class="codex-close" onClick=${() => PM.codex.close()}>CLOSE</button>
        </div>
      </article>
    </div>
  `;
}

function CodexDialog({ onClose }) {
  const first = PM.curriculum.nextLesson();
  const [tab, setTab] = useState('lessons');
  const [selected, setSelected] = useState(first ? first.id : PM.curriculum.LIST[0].id);
  const [storyId, setStoryId] = useState('prologue');
  const stats = PM.curriculum.stats();
  const chapters = (PM.story && PM.story.chapters) || [];

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return function () { window.removeEventListener('keydown', onKeyDown); };
  }, [onClose]);

  return html`
    <div class="codex-overlay" role="presentation">
      <div class="codex-panel" role="dialog" aria-modal="true" aria-labelledby="codex-title">
        <header class="codex-head">
          <div>
            <h2 id="codex-title" class="codex-title">CODEX</h2>
            <p class="codex-sub">FULL PYTHON · 6 PARTS · 18 REGIONS · 54 LESSONS</p>
          </div>
          <div class="codex-progress">
            <b>${stats.done}</b> / ${stats.total} DONE
            <span>${stats.seen} SEEN · ${chapters.length} CHAPTERS</span>
          </div>
        </header>

        <div class="codex-tabs" role="tablist" aria-label="Codex section">
          <button
            type="button"
            role="tab"
            aria-selected=${tab === 'lessons'}
            class=${'codex-tab' + (tab === 'lessons' ? ' is-active' : '')}
            onClick=${() => setTab('lessons')}
          >LESSONS</button>
          <button
            type="button"
            role="tab"
            aria-selected=${tab === 'skills'}
            class=${'codex-tab' + (tab === 'skills' ? ' is-active' : '')}
            onClick=${() => setTab('skills')}
          >SKILLS</button>
          <button
            type="button"
            role="tab"
            aria-selected=${tab === 'story'}
            class=${'codex-tab' + (tab === 'story' ? ' is-active' : '')}
            onClick=${() => setTab('story')}
          >STORY</button>
        </div>

        ${tab === 'lessons'
          ? html`<${Lessons} selected=${selected} setSelected=${setSelected} />`
          : tab === 'skills'
            ? html`<${SkillTree}
                selected=${selected}
                setSelected=${setSelected}
                onOpenLesson=${(id) => { setSelected(id); setTab('lessons'); }}
              />`
            : html`<${Story} selected=${storyId} setSelected=${setStoryId} />`}
      </div>
    </div>
  `;
}

function ensureRoot() {
  root = document.getElementById(ROOT_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = ROOT_ID;
    document.body.appendChild(root);
  }
  return root;
}

function close(result) {
  if (!active) return;
  active = false;
  document.body.classList.remove('codex-open');
  if (root) render(null, root);
  if (root && root.parentNode) root.parentNode.removeChild(root);
  root = null;
  const resolve = closeResolve;
  closeResolve = null;
  if (resolve) resolve(result || null);
}

// Practice follows the same ramp as battle: recognise first, then complete,
// then write. A lesson never opens with a code task in the early regions.
function practiceKind(lesson) {
  const n = lesson.chapter;
  if (n <= 3) return 'mc';
  if (n <= 6) return lesson.id.endsWith('.3') ? 'fill' : 'mc';
  if (n <= 9) return lesson.id.endsWith('.1') ? 'mc' : 'fill';
  if (n <= 12) return lesson.id.endsWith('.3') ? 'code' : 'fill';
  return lesson.id.endsWith('.1') ? 'fill' : 'code';
}

PM.codex = {
  get active() { return active; },

  open: function () {
    if (active) return PM.codex._promise;
    active = true;
    document.body.classList.add('codex-open');
    ensureRoot();
    PM.codex._promise = new Promise(function (resolve) { closeResolve = resolve; });
    render(html`<${CodexDialog} onClose=${() => close(null)} />`, root);
    return PM.codex._promise;
  },

  close: function () { close(null); },

  // Called from a lesson's practice button. The modal closes first so the
  // canvas question screen is visible.
  _practise: function (id) { close({ practise: id }); },

  _drill: function (id) { close({ drill: id }); },

  drill: async function (id) {
    const lesson = PM.curriculum.lesson(id);
    if (!lesson) return false;
    PM.curriculum.markSeen(id);
    const kinds = ['mc', 'fill', 'code'];
    let correct = 0;
    let asked = 0;
    for (const kind of kinds) {
      const ch = PM.challenges.get(lesson.topic, lesson.tier, kind, PM.state.battleSeen, function (list, selectedTopic) {
        return PM.mastery ? PM.mastery.choose(list, selectedTopic || lesson.topic) : PM.pick(list);
      });
      if (!ch) continue;
      const ok = await PM.pc.open(ch, { title: 'DRILL ' + lesson.id, lessonId: lesson.id });
      if (ok === null) break;
      asked += 1;
      if (ok === true) correct += 1;
    }
    if (asked > 0 && correct >= Math.ceil(asked / 2)) {
      PM.curriculum.markDone(id);
      PM.audio.win();
      PM.toast('SKILL SECURED');
      return true;
    }
    PM.toast(asked ? 'DRILL INCOMPLETE' : 'NO DRILL READY');
    return false;
  },

  // Runs after the modal has closed.
  practise: async function (id) {
    const lesson = PM.curriculum.lesson(id);
    if (!lesson) return false;
    PM.curriculum.markSeen(id);
    const kind = practiceKind(lesson);
    const ch = PM.challenges.get(lesson.topic, lesson.tier, kind, PM.state.battleSeen, function (list, selectedTopic) {
      return PM.mastery ? PM.mastery.choose(list, selectedTopic || lesson.topic) : PM.pick(list);
    });
    if (!ch) {
      PM.toast('NO PRACTICE READY');
      return false;
    }
    const ok = await PM.pc.open(ch, { title: 'CODEX', lessonId: lesson.id });
    if (ok === true) {
      PM.curriculum.markDone(id);
      PM.audio.win();
      PM.toast('LESSON SECURE');
      return true;
    }
    if (ok === false) {
      PM.curriculum.markSeen(id);
      PM.toast('READ IT AGAIN, THEN RETRY');
    }
    return false;
  }
};
