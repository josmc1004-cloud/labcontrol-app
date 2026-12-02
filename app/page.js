'use client';

import { useState } from 'react';
import { useData } from '@/components/DataProvider';
import { cargarEjemplo, borrarTodo } from '@/lib/ejemplo';

export default function Inicio() {
  const { data, cargando, error, refresh } = useData();
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState('');
  const [ok, setOk] = useState('');
  const hayDatos = data.pruebas.length > 0;

  async function ejemplo() {
    setOcupado(true);
    setFallo('');
    setOk('');
    try {
      await cargarEjemplo();
      await refresh();
      setOk('Listo. Ve a «Gráfica Levey-Jennings» para verlos.');
    } catch (e) {
      setFallo(e.message);
    }
    setOcupado(false);
  }

  async function borrar() {
    if (!confirm('Se borrarán TODAS tus pruebas, reactivos, controles y resultados. No se puede deshacer. ¿Continuar?')) return;
    setOcupado(true);
    setFallo('');
    setOk('');
    try {
      await borrarTodo();
      await refresh();
      setOk('Datos borrados.');
    } catch (e) {
      setFallo(e.message);
    }
    setOcupado(false);
  }

  const cuentas = [
    ['Pruebas', data.pruebas.length],
    ['Reactivos', data.reactivos.length],
    ['Materiales de control', data.controles.length],
    ['Resultados', data.resultados.length],
  ];

  return (
    <>
      <h1>Control de calidad</h1>
      <p className="subtitulo">
        Registra tus pruebas y materiales de control, captura resultados diarios y obtén
        automáticamente las gráficas de Levey-Jennings con las reglas de Westgard.
      </p>

      {error && (
        <div className="msg-error">
          No se pudieron cargar los datos: {error}. Verifica que ejecutaste el SQL de las tablas en Supabase.
        </div>
      )}

      <div className="metricas">
        {cuentas.map(([rotulo, valor]) => (
          <div className="metrica" key={rotulo}>
            <div className="valor">{cargando ? '…' : valor}</div>
            <div className="rotulo">{rotulo}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <b>Orden recomendado:</b> 1) Pruebas → 2) Reactivos → 3) Materiales de control →
        4) Registrar resultados → 5) Gráfica Levey-Jennings → 6) Reporte semanal.
      </div>

      <h2>Datos de ejemplo</h2>
      <div className="card">
        <p className="gris">
          Para probar la app y ver cómo se marcan las reglas de Westgard. Cuando quieras empezar con tus
          datos reales, bórralos con el botón de abajo.
        </p>
        <button className="btn btn-primario" onClick={ejemplo} disabled={ocupado || hayDatos}>
          {ocupado ? 'Trabajando…' : 'Cargar datos de ejemplo'}
        </button>
        {hayDatos && <p className="gris" style={{ marginTop: 8 }}>Desactivado porque ya hay datos guardados.</p>}
        {ok && <div className="msg-ok">{ok}</div>}
        {fallo && <div className="msg-error">{fallo}</div>}
        {hayDatos && (
          <div style={{ marginTop: 14 }}>
            <button className="btn btn-peligro" onClick={borrar} disabled={ocupado}>
              Borrar todos mis datos
            </button>
          </div>
        )}
      </div>

      <h2>Reglas de Westgard</h2>
      <div className="card">
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><b>1-2s</b> (advertencia): un valor pasa ±2 DE. Revisa las demás reglas.</li>
          <li><b>1-3s</b> (rechazo): un valor pasa ±3 DE. Error aleatorio.</li>
          <li><b>2-2s</b> (rechazo): dos valores seguidos pasan el mismo límite de 2 DE. Error sistemático.</li>
          <li><b>R-4s</b> (rechazo): un valor pasa +2 DE y el siguiente pasa −2 DE (o al revés). Error aleatorio.</li>
          <li><b>4-1s</b> (rechazo): cuatro valores seguidos del mismo lado pasan 1 DE. Error sistemático.</li>
          <li><b>10x</b> (rechazo): diez valores seguidos del mismo lado de la media. Error sistemático.</li>
        </ul>
      </div>
    </>
  );
}
