// Identidad del sistema en un solo lugar. El producto va a servir a otras
// empresas y se va a renombrar: cualquier texto que nombre al sistema o a la
// empresa sale de acá, no de un literal en el JSX. Los colores de marca
// (--brand-*) viven en index.css; los datos de la empresa para presupuestos, en
// constants/presupuesto.js.
const NOMBRE = 'Adri-Mar';
const BAJADA = 'Gestión Online';

export const MARCA = {
  nombre: NOMBRE,
  bajada: BAJADA,
  nombreCompleto: `${NOMBRE} ${BAJADA}`,
  // Se escribe en los metadatos de los PDF generados.
  producto: 'Adri-Mar Gestión',
  empresa: 'Adri Mar Viajes',
};
