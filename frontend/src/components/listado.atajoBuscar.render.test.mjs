// Test del atajo "/" del buscador de los listados. Se corre con `node --test`.

import { test, describe, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(RAIZ, 'package.json'));
const { JSDOM } = require('jsdom');

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.KeyboardEvent = dom.window.KeyboardEvent;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = require('react');
const { act } = React;
const { createRoot } = require('react-dom/client');
const h = React.createElement;

let vite;
let ListadoToolbar;
let contenedor;
let raiz;

before(async () => {
  vite = await createServer({ root: RAIZ, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  ({ ListadoToolbar } = await vite.ssrLoadModule('/src/components/Listado.jsx'));
});
after(() => vite.close());

beforeEach(() => {
  contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  raiz = createRoot(contenedor);
});
afterEach(() => {
  act(() => raiz.unmount());
  contenedor.remove();
});

const BUSQUEDA = { valor: '', onChange() {}, placeholder: 'Buscar viaje' };
const teclear = (destino, key, extra = {}) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra });
  destino.dispatchEvent(e);
  return e;
};

describe('atajo "/" del buscador', () => {
  test('lleva el foco al buscador', async () => {
    await act(async () => raiz.render(h(ListadoToolbar, { busqueda: BUSQUEDA })));
    const e = teclear(document.body, '/');
    assert.equal(document.activeElement, contenedor.querySelector('input'));
    assert.equal(e.defaultPrevented, true);
  });

  test('no se mete cuando ya se está escribiendo en otro campo', async () => {
    const otro = document.createElement('input');
    document.body.appendChild(otro);
    await act(async () => raiz.render(h(ListadoToolbar, { busqueda: BUSQUEDA })));
    otro.focus();
    const e = teclear(otro, '/');
    assert.equal(document.activeElement, otro);
    assert.equal(e.defaultPrevented, false);
    otro.remove();
  });

  test('no actúa con Ctrl y sin buscador no hace nada', async () => {
    await act(async () => raiz.render(h(ListadoToolbar, { busqueda: BUSQUEDA })));
    teclear(document.body, '/', { ctrlKey: true });
    assert.notEqual(document.activeElement, contenedor.querySelector('input'));
    await act(async () => raiz.render(h(ListadoToolbar, {})));
    assert.equal(teclear(document.body, '/').defaultPrevented, false);
  });
});
