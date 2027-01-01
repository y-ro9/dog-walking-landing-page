const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const HTML_PATH = path.join(ROOT, 'index.html');
const SCRIPT_PATH = path.join(ROOT, 'script.js');

function loadPage() {
  let html = fs.readFileSync(HTML_PATH, 'utf8');
  const script = fs.readFileSync(SCRIPT_PATH, 'utf8');
  html = html.replace('</body>', `<script>${script}</script></body>`);
  return new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
}


function futureDateStr() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}


function submitEvent(win) {
  return new win.Event('submit', { bubbles: true, cancelable: true });
}

describe('Happy Path — Primary User Stories', () => {
  test('page renders with a clear hero heading', () => {
    const dom = loadPage();
    const h1 = dom.window.document.querySelector('h1');
    expect(h1).not.toBeNull();
    expect(h1.textContent.trim().length).toBeGreaterThan(0);
  });

  test('services list renders items from structured data', () => {
    const dom = loadPage();
    const list = dom.window.document.querySelector('[data-testid="services-list"]');
    expect(list).not.toBeNull();
    expect(list.querySelectorAll('li').length).toBeGreaterThan(0);
  });
});

describe('Unhappy Path — Edge Cases', () => {
  test('empty services array renders "No data found" message', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const container = doc.querySelector('[data-testid="services-list"]');
    expect(container).not.toBeNull();
    expect(typeof dom.window.renderServices).toBe('function');
    dom.window.renderServices([], container);
    expect(container.textContent).toMatch(/No data found/i);
  });

  test('loading indicator hidden by default and toggles correctly', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const indicator = doc.querySelector('[data-testid="loading-indicator"]');
    expect(indicator).not.toBeNull();
    expect(indicator.hasAttribute('hidden')).toBe(true);
    dom.window.showLoading();
    expect(indicator.hasAttribute('hidden')).toBe(false);
    dom.window.hideLoading();
    expect(indicator.hasAttribute('hidden')).toBe(true);
  });

  test('empty required fields are prevented and highlighted red', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const form = doc.querySelector('#booking-form');
    const event = submitEvent(dom.window);
    form.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(doc.querySelector('#name').classList.contains('error')).toBe(true);
    expect(doc.querySelector('#email').classList.contains('error')).toBe(true);
  });

  test('malformed email is rejected with error highlight', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const form = doc.querySelector('#booking-form');
    doc.querySelector('#name').value = 'John';
    doc.querySelector('#email').value = 'not-an-email';
    doc.querySelector('#service').value = 'basic-walk';
    doc.querySelector('#date').value = futureDateStr();
    const event = submitEvent(dom.window);
    form.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(doc.querySelector('#email').classList.contains('error')).toBe(true);
  });
});

describe('NFR — Accessibility', () => {
  test('all interactive elements have accessible names', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const interactive = doc.querySelectorAll('button, a, input, select, textarea');
    expect(interactive.length).toBeGreaterThan(0);
    interactive.forEach((el) => {
      const hasLabel = Boolean(
        el.hasAttribute('aria-label') ||
        el.hasAttribute('aria-labelledby') ||
        (el.id && doc.querySelector(`label[for="${el.id}"]`)) ||
        el.textContent.trim().length > 0
      );
      expect(hasLabel).toBe(true);
    });
  });

  test('no interactive element has negative tabindex', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    doc.querySelectorAll('button, a, input, select, textarea').forEach((el) => {
      expect(el.getAttribute('tabindex')).not.toBe('-1');
    });
  });
});

describe('NFR — Security', () => {
  test('XSS payload in name field is sanitized before state storage', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const form = doc.querySelector('#booking-form');
    doc.querySelector('#name').value = '<script>alert("xss")</script>John';
    doc.querySelector('#email').value = 'john@example.com';
    doc.querySelector('#service').value = 'basic-walk';
    doc.querySelector('#date').value = futureDateStr();
    form.dispatchEvent(submitEvent(dom.window));

    expect(dom.window.__appState).toBeDefined();
    expect(dom.window.__appState.lastSubmission).toBeDefined();

    const storedName = dom.window.__appState.lastSubmission.name;
    expect(storedName).not.toMatch(/<[^>]*>/);
    expect(storedName).not.toMatch(/[<>]/);
  });
});

describe('NFR — Telemetry', () => {
  test('analytics ping logged with exact message on valid submit', () => {
    const dom = loadPage();
    const doc = dom.window.document;
    const logSpy = jest.fn();
    dom.window.console.log = logSpy;

    const form = doc.querySelector('#booking-form');
    doc.querySelector('#name').value = 'John Doe';
    doc.querySelector('#email').value = 'john@example.com';
    doc.querySelector('#service').value = 'basic-walk';
    doc.querySelector('#date').value = futureDateStr();
    form.dispatchEvent(submitEvent(dom.window));

    expect(logSpy).toHaveBeenCalledWith(
      '[Analytics] User interacted with Static Landing Page'
    );
  });
});
