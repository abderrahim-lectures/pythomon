/* Pythomon — required startup confirmation for a saved AI key */
import { h, render } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import htm from 'htm';

const html = htm.bind(h);
const ROOT_ID = 'ai-confirmation-root';
let active = false;
let root = null;
let closeResolve = null;

function KeyConfirmation({ onConfirm }) {
  const button = useRef(null);
  useEffect(() => {
    if (button.current) button.current.focus();
    function onKeyDown(event) {
      if (event.key === 'Escape' || event.key === 'Tab') event.preventDefault();
    }
    window.addEventListener('keydown', onKeyDown);
    return function () { window.removeEventListener('keydown', onKeyDown); };
  }, []);

  return html`
    <div class="ai-settings-overlay" role="presentation">
      <div class="ai-settings-panel" role="dialog" aria-modal="true" aria-labelledby="ai-confirmation-title" aria-describedby="ai-confirmation-warning">
        <h2 id="ai-confirmation-title" class="ai-settings-title">AI KEY CONFIRMATION</h2>
        <p class="ai-settings-sub">REQUIRED BEFORE CONTINUE</p>
        <p id="ai-confirmation-warning" class="ai-settings-warning">
          Do not use a production API key unless you understand the risks.
          Use a dedicated key with a low spending limit.
        </p>
        <p class="ai-settings-hint">
          This saved key is stored in this browser and sent to your configured AI provider.
          Anyone with access to this device, or another script on the same origin, may read it.
          AI requests stay off until you confirm.
        </p>
        <div class="ai-settings-actions">
          <button
            id="ai-startup-confirm"
            ref=${button}
            type="button"
            class="ai-settings-button primary"
            onClick=${onConfirm}
          >I UNDERSTAND · CONTINUE</button>
        </div>
      </div>
    </div>
  `;
}

function confirm() {
  if (!active) return;
  PM.ai.confirmKey();
  active = false;
  document.body.classList.remove('ai-confirmation-open');
  if (root) render(null, root);
  if (root && root.parentNode) root.parentNode.removeChild(root);
  root = null;
  const resolve = closeResolve;
  closeResolve = null;
  if (resolve) resolve(true);
}

PM.aiConfirmation = {
  get active() { return active; },
  open: function () {
    if (active) return PM.aiConfirmation._promise;
    if (!PM.ai.status().confirmationRequired) return Promise.resolve(true);
    active = true;
    document.body.classList.add('ai-confirmation-open');
    root = document.createElement('div');
    root.id = ROOT_ID;
    document.body.appendChild(root);
    PM.aiConfirmation._promise = new Promise(function (resolve) { closeResolve = resolve; });
    render(html`<${KeyConfirmation} onConfirm=${confirm} />`, root);
    return PM.aiConfirmation._promise;
  }
};
