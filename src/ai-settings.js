/* Pythomon — AI settings modal (Preact + htm, outside the game canvas) */
import { h, render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import htm from 'htm';

const html = htm.bind(h);
const ROOT_ID = 'ai-settings-root';

let active = false;
let closeResolve = null;
let root = null;

function statusText(status) {
  const parts = [status.enabled ? 'LIVE AI ON' : 'LIVE AI OFF'];
  parts.push(status.hasKey ? 'KEY SAVED' : 'NO KEY');
  parts.push('BANK ' + status.bank);
  if (status.cache) parts.push('CACHE ' + status.cache);
  if (status.models && status.models.length > 1) parts.push('MODELS ' + status.models.length);
  if (PM.curriculum) parts.push('ADAPT ' + Math.round(PM.curriculum.targetRate() * 100) + '%');
  return parts.join(' · ');
}

function AiSettingsDialog({ onClose }) {
  const current = PM.ai.current();
  const startEndpoint = current.endpoint || '';
  const startModel = current.model || PM.ai.DEFAULT_MODEL || '';
  const [endpoint, setEndpoint] = useState(startEndpoint);
  const [model, setModel] = useState(startModel);
  const [models, setModels] = useState((current.models || [startModel]).join(', '));
  const [keyValue, setKeyValue] = useState('');
  const [keyTouched, setKeyTouched] = useState(false);
  const [hasKey, setHasKey] = useState(current.hasKey);
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState(PM.ai.status());
  const [message, setMessage] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);
  const firstField = useRef(null);

  useEffect(() => {
    if (firstField.current) firstField.current.focus();
  }, []);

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

  function refresh() {
    const next = PM.ai.status();
    setStatus(next);
    setHasKey(next.hasKey);
    return next;
  }

  function save(event) {
    event.preventDefault();
    const cfg = { endpoint, model, models: models.split(',').map((id) => id.trim()).filter(Boolean) };
    if (keyTouched) cfg.key = keyValue;
    PM.ai.configure(cfg);
    const next = refresh();
    const saved = PM.ai.current();
    setEndpoint(saved.endpoint || '');
    setModel(saved.model || PM.ai.DEFAULT_MODEL || '');
    setModels((saved.models || [saved.model]).join(', '));
    setKeyTouched(false);
    setKeyValue('');
    setMessage(next.enabled
      ? 'Saved. Live AI is enabled.'
      : 'Saved. Live AI is off until an endpoint and key are present.');
  }

  function reset() {
    PM.ai.reset();
    const next = PM.ai.current();
    setEndpoint(next.endpoint || '');
    setModel(next.model || PM.ai.DEFAULT_MODEL || '');
    setModels((next.models || [next.model]).join(', '));
    setKeyTouched(false);
    setKeyValue('');
    refresh();
    setMessage('Reset to the build defaults.');
  }

  function clearKey() {
    PM.ai.configure({ endpoint: endpoint, model: model, models: models.split(',').map((id) => id.trim()).filter(Boolean), key: '' });
    setKeyTouched(false);
    setKeyValue('');
    refresh();
    setMessage('Key cleared. The built-in question bank still works.');
  }

  async function testKey() {
    if (testing) return;
    setTesting(true);
    setTestResult(null);
    const cfg = { endpoint: endpoint, model: model };
    if (keyTouched) cfg.key = keyValue;
    const result = await PM.ai.test(cfg);
    setTestResult(result);
    setTesting(false);
  }

  const keyPlaceholder = hasKey && !keyTouched
    ? 'Saved key — type to replace'
    : 'sk-…';

  return html`
    <div class="ai-settings-overlay" role="presentation">
      <div class="ai-settings-panel" role="dialog" aria-modal="true" aria-labelledby="ai-settings-title">
        <h2 id="ai-settings-title" class="ai-settings-title">AI SETTINGS</h2>
        <p class="ai-settings-sub">OPENAI-COMPATIBLE</p>
        <p class="ai-settings-status">${statusText(status)}</p>
        <p class="ai-settings-adaptive">
          ADAPTIVE LEARNING ON · TARGET ${PM.curriculum ? Math.round(PM.curriculum.targetRate() * 100) : 78}%
        </p>

        <form onSubmit=${save} class="ai-settings-form">
          <label class="ai-settings-label" for="ai-endpoint">ENDPOINT</label>
          <input
            id="ai-endpoint"
            ref=${firstField}
            class="ai-settings-input"
            type="url"
            value=${endpoint}
            onInput=${(e) => setEndpoint(e.currentTarget.value)}
            placeholder="https://openrouter.ai/api/v1"
            autocomplete="off"
            spellcheck=${false}
          />

          <label class="ai-settings-label" for="ai-key">API KEY</label>
          <div class="ai-settings-keyrow">
            <input
              id="ai-key"
              class="ai-settings-input"
              type=${showKey ? 'text' : 'password'}
              value=${keyValue}
              onInput=${(e) => { setKeyTouched(true); setKeyValue(e.currentTarget.value); }}
              placeholder=${keyPlaceholder}
              autocomplete="off"
              spellcheck=${false}
            />
            <button type="button" class="ai-settings-mini" onClick=${() => setShowKey(!showKey)}>
              ${showKey ? 'HIDE' : 'SHOW'}
            </button>
          </div>

          <label class="ai-settings-label" for="ai-model">MODEL</label>
          <input
            id="ai-model"
            class="ai-settings-input"
            type="text"
            value=${model}
            onInput=${(e) => setModel(e.currentTarget.value)}
            placeholder="particle-ai/particle-1:free"
            autocomplete="off"
            spellcheck=${false}
          />
          <p class="ai-settings-hint">Default: OpenRouter with particle-ai/particle-1:free. Any OpenAI-compatible endpoint and model id work.</p>

          <label class="ai-settings-label" for="ai-models">ANALYSIS MODELS</label>
          <input
            id="ai-models"
            class="ai-settings-input"
            type="text"
            value=${models}
            onInput=${(e) => setModels(e.currentTarget.value)}
            placeholder="primary-model, second-model"
            autocomplete="off"
            spellcheck=${false}
          />
          <p class="ai-settings-hint">Primary first. Add one or two different model ids for multi-model error analysis. Normal generation uses only the primary.</p>

          <p class="ai-settings-warning">
            The key is stored in this browser. Anyone with this device, or another
            script on the same GitHub Pages origin, can read it. Use a dedicated
            key with a low credit limit.
          </p>

          <div class="ai-settings-actions">
            <button type="button" class="ai-settings-button test" onClick=${testKey} disabled=${testing}>
              ${testing ? 'TESTING…' : 'TEST KEY'}
            </button>
            <button type="submit" class="ai-settings-button primary">SAVE</button>
            <button type="button" class="ai-settings-button" onClick=${reset}>RESET</button>
            <button type="button" class="ai-settings-button" onClick=${clearKey}>CLEAR KEY</button>
            <button type="button" class="ai-settings-button" onClick=${onClose}>CLOSE</button>
          </div>
          ${testResult ? html`
            <p class=${'ai-settings-test ' + (testResult.ok ? 'ok' : 'fail')} role="status">
              ${testResult.ok
                ? 'KEY OK · HTTP ' + testResult.status + ' · ' + testResult.ms + ' ms · ' + testResult.model
                : 'KEY FAILED · ' + testResult.error}
            </p>
          ` : null}
          ${message ? html`<p class="ai-settings-message" role="status">${message}</p>` : null}
          ${status.error ? html`<p class="ai-settings-error">${status.error}</p>` : null}
        </form>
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
  document.body.classList.remove('ai-settings-open');
  if (root) render(null, root);
  if (root && root.parentNode) root.parentNode.removeChild(root);
  root = null;
  const resolve = closeResolve;
  closeResolve = null;
  if (resolve) resolve();
}

PM.aiSettings = {
  get active() { return active; },
  open: function () {
    if (active) return PM.aiSettings._promise;
    active = true;
    document.body.classList.add('ai-settings-open');
    ensureRoot();
    PM.aiSettings._promise = new Promise(function (resolve) { closeResolve = resolve; });
    render(html`<${AiSettingsDialog} onClose=${close} />`, root);
    return PM.aiSettings._promise;
  },
  close: close
};
