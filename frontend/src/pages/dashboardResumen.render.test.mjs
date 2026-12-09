// Tests del resumen "Para atender" del Dashboard de gestión y del menú del
// celular (Layout): foco, Esc e inert. Se corren con `node --test`.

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
globalThis.localStorage = dom.window.localStorage;
globalThis.Event = dom.window.Event;
globalThis.KeyboardEvent = dom.window.KeyboardEvent;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.scrollTo = () => {};

const React = require('react');
const { act } = React;
const { createRoot } = require('react-dom/client');
const h = React.createElement;

let vite;
let MemoryRouter;
let Routes;
let Route;
let AuthProvider;
let Dashboard;
let contenedor;
let raiz;

const ADMIN = { id: 1, nombre: 'Ana', apellido: 'Pérez', perfil: 'ADMINISTRADOR', habilitadoParaConducir: false };

// Lo que responde el backend en cada prueba.
let alertasDocs;
let serviceAlertas;

before(async () => {
  vite = await createServer({ root: RAIZ, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  const api = (await vite.ssrLoadModule('/src/services/api.js')).default;
  api.get = async (endpoint) => {
    if (endpoint === '/auth/me') return { data: { usuario: JSON.parse(localStorage.getItem('adrimar_usuario')) } };
    if (endpoint === '/dashboard/indicadores') return { data: { mantenimiento: { alertas: serviceAlertas } } };
    if (endpoint === '/documentos/alertas') return { data: alertasDocs };
    if (endpoint === '/viajes') return { data: { viajes: [] } };
    throw new Error(`endpoint no previsto en el test: ${endpoint}`);
  };
  ({ MemoryRouter, Routes, Route } = await import('react-router-dom'));
  ({ AuthProvider } = await vite.ssrLoadModule('/src/context/AuthContext.jsx'));
  Dashboard = (await vite.ssrLoadModule('/src/pages/Dashboard.jsx')).default;
});

after(() => vite.close());

beforeEach(() => {
  alertasDocs = { totalAlertas: 0, vencidos: 0, proximosAVencer: 0, documentos: [] };
  serviceAlertas = [];
  contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  raiz = createRoot(contenedor);
});

afterEach(() => {
  act(() => raiz.unmount());
  contenedor.remove();
  localStorage.clear();
});

async function montarDashboard(usuario = ADMIN) {
  localStorage.setItem('adrimar_token', 'token-de-prueba');
  localStorage.setItem('adrimar_usuario', JSON.stringify(usuario));
  await act(async () => {
    raiz.render(
      h(
        MemoryRouter,
        { initialEntries: ['/'] },
        h(AuthProvider, null, h(Routes, null, h(Route, { path: '*', element: h(Dashboard) })))
      )
    );
  });
}

const resumen = () => contenedor.querySelector('.resumen-urgencias');
const enlaces = () => [...contenedor.querySelectorAll('.resumen-urgencias-item')];

describe('resumen "Para atender" del Dashboard', () => {
  test('lista lo vencido primero y enlaza cada ítem con su panel', async () => {
    alertasDocs = { totalAlertas: 2, vencidos: 2, proximosAVencer: 0, documentos: [] };
    serviceAlertas = [{ estado: 'VENCIDO', vehiculo: { id: 10 } }, { estado: 'PROXIMO', vehiculo: { id: 11 } }];
    await montarDashboard();

    assert.deepEqual(enlaces().map((a) => a.textContent), ['2 documentos vencidos', '1 service vencido']);
    assert.deepEqual(enlaces().map((a) => a.getAttribute('href')), ['#panel-documentacion', '#panel-mantenimiento']);
    assert.ok(enlaces().every((a) => a.classList.contains('es-urgente')));
    for (const a of enlaces()) assert.ok(contenedor.querySelector(a.getAttribute('href')), a.getAttribute('href'));
  });

  test('al tocar un ítem el foco queda en el título del panel', async () => {
    alertasDocs = { totalAlertas: 1, vencidos: 1, proximosAVencer: 0, documentos: [] };
    await montarDashboard();
    // jsdom no implementa scrollIntoView.
    window.HTMLElement.prototype.scrollIntoView = () => {};

    await act(async () => enlaces()[0].click());
    assert.equal(document.activeElement, contenedor.querySelector('#panel-documentacion h2'));
  });

  test('con todo en cero dice que no hay nada urgente', async () => {
    await montarDashboard();
    assert.equal(resumen().textContent, 'Nada urgente por ahora');
  });

  test('si un panel falla no se afirma que todo está al día', async () => {
    const api = (await vite.ssrLoadModule('/src/services/api.js')).default;
    const original = api.get;
    api.get = async (endpoint, config) => {
      if (endpoint === '/documentos/alertas') throw new Error('Network Error');
      return original(endpoint, config);
    };
    try {
      await montarDashboard();
      assert.equal(resumen(), null);
    } finally {
      api.get = original;
    }
  });

  test('el Personal de Taller no lo ve', async () => {
    await montarDashboard({ ...ADMIN, perfil: 'PERSONAL_TALLER' });
    assert.equal(resumen(), null);
  });
});

describe('menú del celular', () => {
  const toggle = () => contenedor.querySelector('.layout-menu-toggle');
  const principal = () => contenedor.querySelector('main');

  test('hay un enlace para saltar al contenido', async () => {
    await montarDashboard();
    const saltar = contenedor.querySelector('.layout-saltar');
    assert.equal(saltar.getAttribute('href'), '#contenido-principal');
    assert.equal(principal().id, 'contenido-principal');
  });

  test('al abrirlo el foco va al primer enlace y el contenido queda inerte', async () => {
    await montarDashboard();
    assert.equal(principal().hasAttribute('inert'), false);

    await act(async () => toggle().click());
    assert.equal(toggle().getAttribute('aria-expanded'), 'true');
    assert.equal(document.activeElement, contenedor.querySelector('#layout-sidebar a'));
    assert.equal(principal().hasAttribute('inert'), true);
  });

  test('Esc lo cierra y devuelve el foco al botón', async () => {
    await montarDashboard();
    await act(async () => toggle().click());

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    assert.equal(toggle().getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, toggle());
    assert.equal(principal().hasAttribute('inert'), false);
  });

  test('al montar no le roba el foco a nadie', async () => {
    await montarDashboard();
    assert.notEqual(document.activeElement, toggle());
  });
});
