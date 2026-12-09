// Resumen "qué hay que atender" arriba del Dashboard de gestión. Cada clave la
// informa su panel cuando termina de cargar; `undefined` = todavía no se sabe
// (cargando o con error), y no se muestra como si fuera cero.

const plural = (n, singular, pluralTexto) => `${n} ${n === 1 ? singular : pluralTexto}`;

// Del más urgente al menos urgente. `urgente` pinta el texto con el color de
// error: solo lo que ya es un estado Vencido (documentos y service). Un viaje
// sin cerrar no se marca con color (ver docs/design-system).
const URGENCIAS = [
  { clave: 'docsVencidos', panel: 'panel-documentacion', urgente: true, texto: (n) => plural(n, 'documento vencido', 'documentos vencidos') },
  { clave: 'servicesVencidos', panel: 'panel-mantenimiento', urgente: true, texto: (n) => plural(n, 'service vencido', 'services vencidos') },
  { clave: 'porConfirmar', panel: 'panel-por-confirmar', urgente: false, texto: (n) => plural(n, 'viaje por confirmar', 'viajes por confirmar') },
  { clave: 'sinCerrar', panel: 'panel-sin-cerrar', urgente: false, texto: (n) => plural(n, 'viaje sin cerrar', 'viajes sin cerrar') },
];

// Lo que hay para atender, sin los que están en cero, en orden de urgencia.
export function armarResumen(valores) {
  return URGENCIAS.filter(({ clave }) => valores[clave] > 0).map(({ clave, panel, urgente, texto }) => ({
    clave,
    panel,
    urgente,
    texto: texto(valores[clave]),
  }));
}

// Solo se puede decir "nada urgente" cuando todos los paneles ya informaron.
export function todoAlDia(valores) {
  return URGENCIAS.every(({ clave }) => valores[clave] === 0);
}
