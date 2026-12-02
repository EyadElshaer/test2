/**
 * Nexifing — Interactive behavior
 * - Accessible mobile navigation drawer
 * - Interactive PremiKeys storefront preview (tabs, payment toggle, order lookup)
 * - WhatsApp project brief builder with field-level validation
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileDrawer();
  initPremiKeysPreview();
  initBriefForm();
});

function initMobileDrawer() {
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggle || !drawer) return;

  function setOpen(open) {
    drawer.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(drawer.hidden);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (!drawer.hidden && !drawer.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initPremiKeysPreview() {
  const tabs = Array.from(document.querySelectorAll('.preview-tab'));
  const panels = Array.from(document.querySelectorAll('.preview-panel'));
  if (!tabs.length) return;

  function activateTab(targetTab) {
    const controlsId = targetTab.getAttribute('aria-controls');
    tabs.forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab === targetTab));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== controlsId;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      activateTab(tabs[next]);
      tabs[next].focus();
    });
  });

  // Catalog item select -> jump to payment check tab
  const selectedLabel = document.getElementById('preview-selected-item');
  const paymentTab = document.getElementById('tab-payment');
  document.querySelectorAll('[data-preview-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-preview-select');
      const price = btn.getAttribute('data-preview-price');
      if (selectedLabel && name && price) {
        selectedLabel.textContent = `${name} · ${price}`;
      }
      if (paymentTab) activateTab(paymentTab);
    });
  });

  // Payment method toggle (InstaPay / Vodafone Cash)
  const methodBtns = document.querySelectorAll('.method-pill');
  const methodValue = document.getElementById('preview-method-value');
  methodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const method = btn.getAttribute('data-method') || 'InstaPay';
      methodBtns.forEach((other) => {
        const isCurrent = other === btn;
        other.classList.toggle('active', isCurrent);
        other.setAttribute('aria-pressed', String(isCurrent));
      });
      if (methodValue) methodValue.textContent = method;
    });
  });

  // Public order lookup demo
  const lookupForm = document.getElementById('preview-lookup-form');
  const lookupInput = document.getElementById('preview-order-id');
  const lookupResult = document.getElementById('preview-lookup-result');
  if (lookupForm && lookupInput && lookupResult) {
    lookupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawId = lookupInput.value.trim();
      const safeId = rawId || 'PK-2026-9418';
      lookupInput.value = safeId;

      lookupResult.innerHTML = '';
      const rows = [
        ['Order', safeId, 'mono'],
        ['Status', 'Fulfilled', 'positive'],
        ['License key', 'W11P-9K4X-••••-7Q2M', 'mono'],
      ];
      rows.forEach(([label, value, extraClass]) => {
        const row = document.createElement('div');
        row.className = 'receipt-row';
        const l = document.createElement('span');
        l.className = 'receipt-label';
        l.textContent = label;
        const v = document.createElement('span');
        v.className = `receipt-value ${extraClass}`;
        v.textContent = value;
        row.append(l, v);
        lookupResult.append(row);
      });
    });
  }
}

function initBriefForm() {
  const form = document.getElementById('inquiry-form');
  const scopeBtns = document.querySelectorAll('.scope-btn');
  const scopeInput = document.getElementById('form-type');
  const nameInput = document.getElementById('form-name');
  const notesInput = document.getElementById('form-notes');
  const nameError = document.getElementById('error-name');
  const notesError = document.getElementById('error-notes');

  if (!form) return;

  scopeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scopeBtns.forEach((other) => {
        const isCurrent = other === btn;
        other.classList.toggle('active', isCurrent);
        other.setAttribute('aria-pressed', String(isCurrent));
      });
      if (scopeInput) {
        scopeInput.value = btn.getAttribute('data-value') || btn.textContent.trim();
      }
    });
  });

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  nameInput?.addEventListener('input', () => setFieldError(nameInput, nameError, ''));
  notesInput?.addEventListener('input', () => setFieldError(notesInput, notesError, ''));

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = nameInput?.value.trim() || '';
    const notes = notesInput?.value.trim() || '';
    const scope = scopeInput?.value || 'Custom website';

    let firstInvalid = null;

    if (!name) {
      setFieldError(nameInput, nameError, 'Enter your name or company before opening WhatsApp.');
      firstInvalid = nameInput;
    } else {
      setFieldError(nameInput, nameError, '');
    }

    if (!notes) {
      setFieldError(notesInput, notesError, 'Add a short summary of what you want to build.');
      if (!firstInvalid) firstInvalid = notesInput;
    } else {
      setFieldError(notesInput, notesError, '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const message = [
      `Hi Nexifing, I am ${name}.`,
      '',
      `Project type: ${scope}`,
      '',
      'Project details:',
      notes,
    ].join('\n');

    const url = `https://wa.me/201202000210?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}
