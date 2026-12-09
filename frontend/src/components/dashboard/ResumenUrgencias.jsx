import { useCallback, useContext, useMemo, useState } from 'react';
import { ResumenContext } from './resumenUrgenciasContext';
import { armarResumen, todoAlDia } from '../../utils/resumenUrgencias';
import './ResumenUrgencias.css';

export function ResumenUrgenciasProvider({ children }) {
  const [valores, setValores] = useState({});
  const informar = useCallback((clave, valor) => {
    setValores((previos) => (previos[clave] === valor ? previos : { ...previos, [clave]: valor }));
  }, []);
  const contexto = useMemo(() => ({ valores, informar }), [valores, informar]);
  return <ResumenContext.Provider value={contexto}>{children}</ResumenContext.Provider>;
}

// Lleva al panel y deja el foco en su título, para que el lector de pantalla
// diga dónde cayó.
function irAlPanel(e, idPanel) {
  const panel = document.getElementById(idPanel);
  if (!panel) return;
  e.preventDefault();
  panel.scrollIntoView({ block: 'start' });
  const titulo = panel.querySelector('h2');
  if (titulo) {
    titulo.tabIndex = -1;
    titulo.focus({ preventScroll: true });
  }
}

// Línea con lo que hay para atender, del más urgente al menos. Sin tiles de
// métricas: es texto, como el resto de los resúmenes del sistema, pero con
// enlaces a cada panel.
function ResumenUrgencias() {
  const contexto = useContext(ResumenContext);
  if (!contexto) return null;

  const items = armarResumen(contexto.valores);
  const alDia = todoAlDia(contexto.valores);
  if (items.length === 0 && !alDia) return null;

  return (
    <section className="resumen-urgencias" aria-label="Para atender">
      {alDia ? (
        <p className="resumen-urgencias-vacio">Nada urgente por ahora</p>
      ) : (
        <ul className="resumen-urgencias-lista">
          {items.map((item) => (
            <li key={item.clave}>
              <a
                href={`#${item.panel}`}
                className={`resumen-urgencias-item${item.urgente ? ' es-urgente' : ''}`}
                onClick={(e) => irAlPanel(e, item.panel)}
              >
                {item.texto}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ResumenUrgencias;
