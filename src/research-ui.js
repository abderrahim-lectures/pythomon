/* Pythomon — Local Research Log dialog (Preact + htm, outside the game canvas) */
import { h, render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import htm from 'htm';

const html = htm.bind(h);
const ROOT_ID = 'research-root';
const CATEGORIES = [
  'session', 'question', 'feedback', 'mastery', 'reflection',
  'progression', 'collaboration', 'signal', 'system'
];
const FORMATS = ['json', 'csv', 'txt'];

let active = false;
let closeResolve = null;
let root = null;

function recordSystem(verb, data) {
  try {
    if (PM.research && typeof PM.research.record === 'function') {
      PM.research.record('system', verb, data);
    }
  } catch (error) {
    // Recording an export event must never block the export itself.
  }
}

function readSnapshot() {
  try {
    return PM.research && typeof PM.research.snapshot === 'function'
      ? PM.research.snapshot()
      : null;
  } catch (error) {
    return null;
  }
}

function sessionIdOf(value) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && value.id != null) return String(value.id);
  return null;
}

function currentSessionId(snapshot) {
  try {
    if (PM.research && typeof PM.research.currentSession === 'function') {
      const id = sessionIdOf(PM.research.currentSession());
      if (id) return id;
    }
  } catch (error) {}
  if (snapshot && snapshot.currentSessionId != null) return String(snapshot.currentSessionId);
  return null;
}

function sessionOptions(snapshot) {
  const sessions = snapshot && Array.isArray(snapshot.sessions) ? snapshot.sessions : [];
  const seen = {};
  const out = [];
  sessions.forEach(function (session) {
    const id = sessionIdOf(session);
    if (!id || seen[id]) return;
    seen[id] = true;
    out.push(id);
  });
  return out;
}

function buildExport(snapshot, options) {
  if (!PM.researchExport || typeof PM.researchExport.buildExport !== 'function') {
    return { error: 'Research export module is not available.' };
  }
  try {
    return { result: PM.researchExport.buildExport(snapshot, options) };
  } catch (error) {
    return { error: error && error.message ? error.message : String(error) };
  }
}

function ResearchDialog({ initialSnapshot, onClose }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [format, setFormat] = useState('json');
  const [sessionId, setSessionId] = useState('all');
  const [selected, setSelected] = useState(function () {
    const map = {};
    CATEGORIES.forEach(function (category) { map[category] = true; });
    return map;
  });
  const [includeResponseText, setIncludeResponseText] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState('all');
  const [deleteArmed, setDeleteArmed] = useState(false);
  const [deleteAllArmed, setDeleteAllArmed] = useState(false);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [aiConsent, setAiConsent] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiRunning, setAiRunning] = useState(false);
  const aiRunningRef = useRef(false);
  aiRunningRef.current = aiRunning;
  const [aiMessage, setAiMessage] = useState('');
  const [aiError, setAiError] = useState('');
  const firstField = useRef(null);
  const panelRef = useRef(null);
  const lastPreviewKey = useRef('');
  const aiSelectionVersion = useRef(0);

  useEffect(() => {
    if (firstField.current) firstField.current.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!aiRunningRef.current) onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll(
        'button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (!items.length) { event.preventDefault(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      const focused = document.activeElement;
      if (event.shiftKey && (focused === first || !panelRef.current.contains(focused))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (focused === last || !panelRef.current.contains(focused))) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return function () { window.removeEventListener('keydown', onKeyDown); };
  }, [onClose]);

  const categories = CATEGORIES.filter(function (category) { return selected[category]; });
  const options = {
    format: format,
    sessionId: sessionId,
    categories: categories,
    includeResponseText: includeResponseText
  };
  const built = buildExport(snapshot, options);
  const result = built.result || null;
  const exportError = built.error || '';
  const sessions = sessionOptions(snapshot);
  const aiStatus = PM.ai && typeof PM.ai.status === 'function' ? PM.ai.status() : { analysisReady: false, models: [] };
  const summarySessionId = sessionId === 'current' ? (currentSessionId(snapshot) || 'current') : sessionId;
  const summaryResult = (function () {
    if (!PM.researchSummary || typeof PM.researchSummary.build !== 'function') {
      return { error: 'Anonymous summary module is not available.' };
    }
    try {
      return { result: PM.researchSummary.build(snapshot, { sessionId: summarySessionId, categories: categories }) };
    } catch (error) {
      return { error: error && error.message ? error.message : 'Summary could not be built from this log.' };
    }
  })();
  const aiSummary = summaryResult.result || null;
  const aiEndpointHost = (function () {
    try { return new URL(PM.ai.current().endpoint).host; } catch (error) { return ''; }
  })();
  const aiGenerationPreview = aiAnalysis && aiAnalysis.ok && aiSummary
    ? PM.prompts.adaptiveQuestion(
        aiSummary.text,
        aiAnalysis.targets[0],
        PM.curriculum ? PM.curriculum.targetRate() : 0.775,
        { chapterId: PM.questionStory.current(aiAnalysis.targets[0].topic).chapterId }
      )
    : '';

  useEffect(() => {
    invalidateAiSelection();
  }, [sessionId, categories.join(','), snapshot]);

  function invalidateAiSelection() {
    aiSelectionVersion.current++;
    setAiConsent(false);
    setAiAnalysis(null);
    setAiMessage('');
    setAiError('');
  }

  function updateAiRunning(value) {
    aiRunningRef.current = value;
    setAiRunning(value);
  }

  async function runAiAnalysis() {
    if (!aiConsent || !aiSummary || !aiStatus.analysisReady || aiRunningRef.current) return;
    const version = aiSelectionVersion.current;
    setAiConsent(false);
    updateAiRunning(true);
    setAiMessage('');
    setAiError('');
    try {
      const result = await PM.aiAdaptive.analyzeErrors(aiSummary.text);
      if (version !== aiSelectionVersion.current) return;
      if (!result.ok) {
        setAiAnalysis(null);
        setAiError(result.reason || 'Multi-model analysis failed.');
        return;
      }
      setAiAnalysis(result);
      setAiMessage('ANALYSIS READY · REVIEW GENERATION DATA');
    } finally {
      updateAiRunning(false);
    }
  }

  async function runAiGeneration() {
    if (!aiConsent || !aiSummary || !aiAnalysis || !aiAnalysis.ok || aiRunningRef.current) return;
    const version = aiSelectionVersion.current;
    setAiConsent(false);
    updateAiRunning(true);
    setAiMessage('');
    setAiError('');
    try {
      const result = await PM.aiAdaptive.generateAdaptive(aiSummary.text, aiAnalysis.targets, {
        used: PM.state && Array.isArray(PM.state.battleSeen) ? PM.state.battleSeen : [],
        codes: PM.state && Array.isArray(PM.state.battleCodes) ? PM.state.battleCodes : [],
        target: PM.curriculum ? PM.curriculum.targetRate() : 0.775
      });
      if (version !== aiSelectionVersion.current) return;
      if (!result.ok) {
        setAiError(result.reason || 'Adaptive question generation failed.');
        return;
      }
      setAiMessage(result.accepted + ' VALIDATED QUESTION READY FOR A MATCHING BATTLE CONTEXT');
    } finally {
      updateAiRunning(false);
    }
  }

  // One export.previewed event per distinct preview the learner sees.
  useEffect(() => {
    if (!result) return;
    const key = [format, sessionId, categories.join(','), includeResponseText ? '1' : '0',
      result.count, result.text.length].join('|');
    if (lastPreviewKey.current === key) return;
    lastPreviewKey.current = key;
    recordSystem('export.previewed', {
      format: format,
      sessionId: result.metadata && result.metadata.sessionId != null
        ? result.metadata.sessionId : sessionId,
      categories: categories.slice(),
      includeResponseText: includeResponseText,
      eventCount: result.count
    });
  }, [result && result.text, format, sessionId, categories.join(','), includeResponseText]);

  function toggleCategory(category, checked) {
    invalidateAiSelection();
    setSelected(function (prev) {
      const next = Object.assign({}, prev);
      next[category] = checked;
      return next;
    });
    setMessage('');
  }

  function download() {
    if (!result || exportError) return;
    try {
      const blob = new Blob([result.text], { type: result.mime });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      recordSystem('export.downloaded', {
        format: format,
        filename: result.filename,
        mime: result.mime,
        sessionId: result.metadata && result.metadata.sessionId != null
          ? result.metadata.sessionId : sessionId,
        categories: categories.slice(),
        includeResponseText: includeResponseText,
        eventCount: result.count
      });
      setActionError('');
      setMessage('DOWNLOADED ' + result.filename);
    } catch (error) {
      setMessage('');
      setActionError('Download failed: ' + (error && error.message ? error.message : String(error)));
    }
  }

  function armDelete() {
    setDeleteArmed(true);
    setMessage('');
    setActionError('');
  }

  function cancelDelete() {
    setDeleteArmed(false);
  }

  function deleteLabel() {
    if (deleteTarget === 'all') return 'the research log (game save kept)';
    if (deleteTarget === 'current') return 'the current session';
    return 'session ' + deleteTarget;
  }

  function confirmDelete() {
    let scope = 'all';
    let targetId = null;
    if (deleteTarget === 'current') {
      scope = 'current';
      targetId = currentSessionId(snapshot);
      if (!targetId) {
        setDeleteArmed(false);
        setActionError('No current session to delete.');
        return;
      }
    } else if (deleteTarget !== 'all') {
      scope = 'session';
      targetId = deleteTarget;
    }
    const label = deleteLabel();
    invalidateAiSelection();
    try {
      const cleared = targetId === null ? PM.research.clear() : PM.research.clear(targetId);
      if (!cleared) {
        setDeleteArmed(false);
        setMessage('');
        setActionError('Delete failed: browser storage could not be updated. Your log was kept.');
        return;
      }
      recordSystem('data.deleted', {
        scope: scope,
        sessionId: targetId || 'all'
      });
      try { PM.research.pause('research-dialog', Date.now()); } catch (error) {}
      const next = readSnapshot();
      setSnapshot(next);
      if (targetId !== null && String(sessionId) === String(targetId)) setSessionId('all');
      setDeleteTarget('all');
      setDeleteArmed(false);
      setActionError('');
      setMessage('DELETED ' + label);
    } catch (error) {
      setDeleteArmed(false);
      setMessage('');
      setActionError('Delete failed: ' + (error && error.message ? error.message : String(error)));
    }
  }

  function armDeleteAll() {
    invalidateAiSelection();
    setDeleteArmed(false);
    setDeleteAllArmed(true);
    setMessage('');
    setActionError('');
  }

  function resetRemovedKeys(keys) {
    function removed(key) {
      try { return localStorage.getItem(key) === null; } catch (error) { return false; }
    }
    if (removed('pythomon.ai.v1') && PM.ai && typeof PM.ai.reset === 'function') PM.ai.reset();
    if (removed(keys[0])) PM.state = null;
    if (removed('pythomon.muted') && PM.audio) PM.audio.muted = false;
  }

  async function confirmDeleteAll() {
    if (aiRunningRef.current) return;
    invalidateAiSelection();
    updateAiRunning(true);
    setMessage('');
    setActionError('');
    try {
      if (!PM.research.clear()) {
        setActionError('Delete incomplete: the research log could not be removed. No other data was removed.');
        return;
      }
      const keys = [
        PM.save && PM.save.key ? PM.save.key : 'pythomon.save.v1',
        'pythomon.ai.v1',
        'pythomon.muted',
        PM.research.STORE_KEY || 'pythomon.research.v1'
      ];
      const failed = [];
      keys.forEach(function (key) {
        try { localStorage.removeItem(key); } catch (error) { failed.push(key); }
      });
      keys.forEach(function (key) {
        if (failed.indexOf(key) >= 0) return;
        try { if (localStorage.getItem(key) !== null) failed.push(key); } catch (error) { failed.push(key); }
      });
      if (failed.length) {
        resetRemovedKeys(keys);
        setActionError('Delete incomplete: ' + failed.join(', ') + '. Removed keys were reset. Data that could not be removed was kept for retry.');
        return;
      }
      let identityError = null;
      try {
        if (PM.net && typeof PM.net.close === 'function') PM.net.close();
        if (PM.netbattle && typeof PM.netbattle.close === 'function') PM.netbattle.close();
        const identity = await import('@trystero-p2p/core');
        await identity.clearUserIdentity('pythomon.example.com');
      } catch (error) {
        identityError = error;
      }
      const reset = PM.research && typeof PM.research.reset === 'function' && PM.research.reset();
      if (identityError || !reset) {
        resetRemovedKeys(keys);
        setActionError('Delete incomplete: multiplayer identity or research reset failed. Removed keys were reset. Retry before continuing.');
        return;
      }
      if (PM.ai && typeof PM.ai.reset === 'function') PM.ai.reset();
      if (PM.audio) PM.audio.muted = false;
      PM.state = null;
      setDeleteAllArmed(false);
      onClose();
      if (typeof PM.returnToTitle === 'function') PM.returnToTitle();
    } finally {
      updateAiRunning(false);
    }
  }

  const status = (function () {
    const eventCount = snapshot && Array.isArray(snapshot.events) ? snapshot.events.length : 0;
    const sessionCount = snapshot && Array.isArray(snapshot.sessions) ? snapshot.sessions.length : 0;
    const storage = snapshot && snapshot.storageAvailable === false
      ? 'MEMORY ONLY · EXPORT BEFORE RELOAD'
      : 'LOCAL BROWSER STORAGE';
    return storage + ' · ' + sessionCount + ' SESSION(S) · ' + eventCount + ' EVENT(S) · NO AUTOMATIC UPLOAD';
  })();

  return html`
    <div class="ai-settings-overlay" role="presentation">
      <div ref=${panelRef} class="ai-settings-panel research-panel" role="dialog" aria-modal="true" aria-labelledby="research-title">
        <h2 id="research-title" class="ai-settings-title">LOCAL RESEARCH LOG</h2>
        <p class="ai-settings-sub">STORED IN THIS BROWSER ONLY · EXPORT OR DELETE</p>
        <p class="ai-settings-status">${status}</p>

        <div class="ai-settings-form">
          <label class="ai-settings-label" for="research-format">FORMAT</label>
          <select
            id="research-format"
            ref=${firstField}
            class="ai-settings-input"
            value=${format}
            onChange=${(e) => { setFormat(e.currentTarget.value); setMessage(''); }}
          >
            ${FORMATS.map((f) => html`<option value=${f}>${f.toUpperCase()}</option>`)}
          </select>

          <label class="ai-settings-label" for="research-session">SESSION</label>
          <select
            id="research-session"
            class="ai-settings-input"
            value=${sessionId}
            disabled=${aiRunning}
            onChange=${(e) => { invalidateAiSelection(); setSessionId(e.currentTarget.value); setMessage(''); }}
          >
            <option value="all">ALL SESSIONS</option>
            <option value="current">CURRENT SESSION</option>
            ${sessions.map((id) => html`<option value=${id}>SESSION ${id}</option>`)}
          </select>

          <span class="ai-settings-label">CATEGORIES</span>
          <div class="research-categories">
            ${CATEGORIES.map((category) => html`
              <label class="research-check" for=${'research-cat-' + category}>
                <input
                  id=${'research-cat-' + category}
                  type="checkbox"
                  checked=${!!selected[category]}
                  disabled=${aiRunning}
                  onChange=${(e) => toggleCategory(category, e.currentTarget.checked)}
                />
                <span>${category.toUpperCase()}</span>
              </label>
            `)}
          </div>

          <label class="research-check" for="research-response-text">
            <input
              id="research-response-text"
              type="checkbox"
              checked=${includeResponseText}
              onChange=${(e) => { setIncludeResponseText(e.currentTarget.checked); setMessage(''); }}
            />
            <span>INCLUDE RESPONSE TEXT</span>
          </label>
          ${includeResponseText ? html`
            <p class="ai-settings-warning" role="alert">
              Response text can contain a learner's own answers and other personal
              data. The export file will include it. Review the file before sharing.
            </p>
          ` : null}

          ${exportError ? html`
            <p class="ai-settings-error research-error" role="alert">${exportError}</p>
          ` : null}
          ${result && result.warnings && result.warnings.length ? html`
            <div class="ai-settings-warning" role="status">
              ${result.warnings.map((warning) => html`<div>${warning}</div>`)}
            </div>
          ` : null}

          <div class="ai-settings-actions">
            <button
              type="button"
              id="research-download"
              class="ai-settings-button primary"
              onClick=${download}
              disabled=${!result || !!exportError}
            >DOWNLOAD ${format.toUpperCase()}</button>
            <button type="button" class="ai-settings-button" onClick=${onClose} disabled=${aiRunning}>CLOSE</button>
          </div>

          ${message ? html`<p class="ai-settings-message" role="status">${message}</p>` : null}
          ${actionError ? html`<p class="ai-settings-error" role="alert">${actionError}</p>` : null}

          <span class="ai-settings-label">PREVIEW${result ? ' · ' + result.count + ' EVENT(S)' : ''}</span>
          <pre id="research-preview" class="research-preview" aria-label="Export preview">${result ? result.text : ''}</pre>

          <span class="ai-settings-label">AI ADAPTATION · OPTIONAL</span>
          <p class="ai-settings-hint">
            ALGORITHM PATH: answers update Elo/BKT for static selection.
            AI PATH: selected models analyze this anonymous aggregate, then generate one validated question.
          </p>
          <p class="ai-settings-status">
            ${aiStatus.analysisReady
              ? 'READY · ' + aiStatus.models.length + ' MODEL IDS'
              : 'AI PATH OFF · TWO MODEL IDS AND A SECURE ENDPOINT REQUIRED'}
          </p>
          <p class="ai-settings-warning">
            The summary has no direct ids, timestamps, answers, code or reflections.
            Aggregation reduces identifiability but cannot guarantee anonymity.
            The provider still receives the key, IP address, request time and user agent.
            Nothing is sent until you consent and click ANALYZE.
          </p>
          <pre id="research-ai-preview" class="research-preview" aria-label="Anonymous AI summary">${aiSummary ? aiSummary.text : summaryResult.error}</pre>
          ${aiSummary && aiSummary.ignoredEventCount > 0 ? html`
            <p class="ai-settings-hint">${aiSummary.ignoredEventCount} selected event(s) stay out of the AI summary for privacy.</p>
          ` : null}
          <label class="research-check" for="research-ai-consent">
            <input
              id="research-ai-consent"
              type="checkbox"
              checked=${aiConsent}
              disabled=${!aiSummary || !aiStatus.analysisReady || aiRunning}
              onChange=${(e) => {
                if (e.currentTarget.checked) { setAiConsent(true); setAiError(''); }
                else { invalidateAiSelection(); }
              }}
            />
            <span>I CONSENT TO SEND THIS SUMMARY TO ${aiEndpointHost || 'THE CONFIGURED ENDPOINT'} FOR ANALYSIS AND GENERATION</span>
          </label>
          <div class="ai-settings-actions">
            <button
              type="button"
              id="research-analyze"
              class="ai-settings-button primary"
              disabled=${!aiConsent || !aiSummary || !aiStatus.analysisReady || aiRunning}
              onClick=${runAiAnalysis}
            >${aiRunning && !aiAnalysis ? 'ANALYZING…' : 'ANALYZE WITH ' + aiStatus.models.length + ' MODELS'}</button>
          </div>
          ${aiAnalysis && aiAnalysis.ok && aiSummary ? html`
            <span class="ai-settings-label">GENERATION USER PROMPT · EXACT PROVIDER TEXT</span>
            <pre id="research-ai-targets" class="research-preview" aria-label="Adaptive generation data">${aiGenerationPreview}</pre>
            <div class="ai-settings-actions">
              <button
                type="button"
                id="research-generate"
                class="ai-settings-button primary"
                disabled=${!aiConsent || aiRunning}
                onClick=${runAiGeneration}
              >${aiRunning ? 'GENERATING…' : 'GENERATE 1 VALIDATED QUESTION'}</button>
            </div>
          ` : null}
          ${aiMessage ? html`<p class="ai-settings-message" role="status">${aiMessage}</p>` : null}
          ${aiError ? html`<p class="ai-settings-error" role="alert">${aiError}</p>` : null}

          <span class="ai-settings-label">DELETE LOCAL DATA</span>
          <select
            id="research-delete-target"
            class="ai-settings-input"
            value=${deleteTarget}
            disabled=${aiRunning}
            onChange=${(e) => { setDeleteTarget(e.currentTarget.value); setDeleteArmed(false); setMessage(''); }}
          >
            <option value="all">ALL SESSIONS</option>
            <option value="current">CURRENT SESSION</option>
            ${sessions.map((id) => html`<option value=${id}>SESSION ${id}</option>`)}
          </select>
          ${deleteArmed ? html`
            <p class="ai-settings-warning" role="alert">
              Delete ${deleteLabel()}? This cannot be undone.
            </p>
            <div class="ai-settings-actions">
              <button type="button" id="research-delete-confirm" class="ai-settings-button" disabled=${aiRunning} onClick=${confirmDelete}>
                CONFIRM DELETE
              </button>
              <button type="button" id="research-delete-cancel" class="ai-settings-button" onClick=${cancelDelete}>
                CANCEL
              </button>
            </div>
          ` : html`
            <div class="ai-settings-actions">
              <button type="button" id="research-delete" class="ai-settings-button" disabled=${aiRunning} onClick=${armDelete}>
                DELETE…
              </button>
            </div>
          `}

          <span class="ai-settings-label">DELETE ALL PYTHOMON DATA</span>
          <p class="ai-settings-warning">
            This removes the game save, research log, saved AI configuration and sound preference.
            Other projects on this origin are left unchanged.
          </p>
          ${deleteAllArmed ? html`
            <p class="ai-settings-warning" role="alert">
              Delete all Pythomon data on this browser? This cannot be undone.
            </p>
            <div class="ai-settings-actions">
              <button type="button" id="research-delete-all-confirm" class="ai-settings-button" disabled=${aiRunning} onClick=${confirmDeleteAll}>
                YES · DELETE ALL DATA
              </button>
              <button type="button" id="research-delete-all-cancel" class="ai-settings-button" disabled=${aiRunning} onClick=${() => setDeleteAllArmed(false)}>
                CANCEL
              </button>
            </div>
          ` : html`
            <div class="ai-settings-actions">
              <button type="button" id="research-delete-all" class="ai-settings-button" disabled=${aiRunning} onClick=${armDeleteAll}>
                DELETE ALL DATA…
              </button>
            </div>
          `}
        </div>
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

function close() {
  if (!active) return;
  active = false;
  document.body.classList.remove('research-open');
  if (root) render(null, root);
  if (root && root.parentNode) root.parentNode.removeChild(root);
  root = null;
  try {
    if (PM.research && typeof PM.research.resume === 'function') {
      PM.research.resume('research-dialog', Date.now());
    }
  } catch (error) {}
  const resolve = closeResolve;
  closeResolve = null;
  if (resolve) resolve();
}

PM.researchUI = {
  get active() { return active; },
  open: function () {
    if (active) return PM.researchUI._promise;
    active = true;
    document.body.classList.add('research-open');
    try {
      if (PM.research && typeof PM.research.pause === 'function') {
        PM.research.pause('research-dialog', Date.now());
      }
    } catch (error) {}
    const snapshot = readSnapshot();
    ensureRoot();
    PM.researchUI._promise = new Promise(function (resolve) { closeResolve = resolve; });
    render(html`<${ResearchDialog} initialSnapshot=${snapshot} onClose=${close} />`, root);
    return PM.researchUI._promise;
  },
  close: close
};
