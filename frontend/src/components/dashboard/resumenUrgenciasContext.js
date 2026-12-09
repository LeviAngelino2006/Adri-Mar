import { createContext, useContext, useEffect } from 'react';

// Cada panel del Dashboard de gestión carga sus propios datos. Para armar el
// resumen de arriba sin pedirlos dos veces, cada panel informa su cantidad acá
// cuando termina de cargar.
export const ResumenContext = createContext(null);

// Un panel informa su cantidad; `undefined` mientras carga o si falló. Sin
// proveedor (el panel suelto, en tests) no hace nada.
export function useInformarUrgencia(clave, valor) {
  const contexto = useContext(ResumenContext);
  const informar = contexto?.informar;
  useEffect(() => {
    if (informar) informar(clave, valor);
  }, [informar, clave, valor]);
}
