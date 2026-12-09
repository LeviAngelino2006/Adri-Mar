import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { armarResumen, todoAlDia } from './resumenUrgencias.js';

describe('armarResumen', () => {
  test('ordena por urgencia y omite lo que está en cero', () => {
    const items = armarResumen({ docsVencidos: 2, servicesVencidos: 0, porConfirmar: 3, sinCerrar: 1 });
    assert.deepEqual(
      items.map((i) => i.texto),
      ['2 documentos vencidos', '3 viajes por confirmar', '1 viaje sin cerrar']
    );
  });

  test('usa el singular con uno', () => {
    const [item] = armarResumen({ servicesVencidos: 1 });
    assert.equal(item.texto, '1 service vencido');
  });

  test('solo documentos y services vencidos son urgentes (color de error)', () => {
    const items = armarResumen({ docsVencidos: 1, servicesVencidos: 1, porConfirmar: 1, sinCerrar: 1 });
    assert.deepEqual(items.map((i) => i.urgente), [true, true, false, false]);
  });

  test('lo que todavía no informó no cuenta como cero ni aparece', () => {
    assert.deepEqual(armarResumen({ porConfirmar: 2 }).map((i) => i.clave), ['porConfirmar']);
  });
});

describe('todoAlDia', () => {
  test('es verdadero solo cuando los cuatro informaron cero', () => {
    assert.equal(todoAlDia({ docsVencidos: 0, servicesVencidos: 0, porConfirmar: 0, sinCerrar: 0 }), true);
  });

  test('con alguno pendiente de informar no se puede afirmar', () => {
    assert.equal(todoAlDia({ docsVencidos: 0, servicesVencidos: 0, porConfirmar: 0 }), false);
  });

  test('con algo para atender es falso', () => {
    assert.equal(todoAlDia({ docsVencidos: 1, servicesVencidos: 0, porConfirmar: 0, sinCerrar: 0 }), false);
  });
});
