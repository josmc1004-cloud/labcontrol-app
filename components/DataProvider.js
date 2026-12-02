'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { evaluarTodo } from '@/lib/westgard';

const VACIO = { pruebas: [], reactivos: [], controles: [], resultados: [] };
const DataContext = createContext({
  data: VACIO,
  ev: [],
  cargando: true,
  error: '',
  refresh: async () => {},
});

// Trae todas las filas de una tabla, de 1000 en 1000 (límite de Supabase por consulta).
async function traerTodo(tabla) {
  let todo = [];
  let desde = 0;
  const paso = 1000;
  for (;;) {
    const { data, error } = await supabase
      .from(tabla)
      .select('*')
      .order('id', { ascending: true })
      .range(desde, desde + paso - 1);
    if (error) throw new Error(error.message);
    todo = todo.concat(data);
    if (data.length < paso) break;
    desde += paso;
  }
  return todo;
}

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(VACIO);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const [pruebas, reactivos, controles, resultados] = await Promise.all([
        traerTodo('pruebas'),
        traerTodo('reactivos'),
        traerTodo('controles'),
        traerTodo('resultados'),
      ]);
      setData({ pruebas, reactivos, controles, resultados });
      setError('');
    } catch (e) {
      setError(e.message || 'No se pudieron cargar los datos.');
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setData(VACIO);
      return;
    }
    let activo = true;
    setCargando(true);
    refresh().finally(() => {
      if (activo) setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, [user, refresh]);

  // Resultados ya evaluados: con Z, reglas, estado y datos de su prueba y material.
  const ev = useMemo(() => {
    const pruebas = new Map(data.pruebas.map((p) => [p.id, p]));
    const controles = new Map(data.controles.map((c) => [c.id, c]));
    const reactivos = new Map(data.reactivos.map((r) => [r.id, r]));
    return evaluarTodo(data.resultados, data.controles).map((r) => {
      const c = controles.get(r.control_id);
      const p = c ? pruebas.get(c.prueba_id) : null;
      const x = r.reactivo_id ? reactivos.get(r.reactivo_id) : null;
      return {
        ...r,
        prueba: p ? p.nombre : '',
        unidad: p ? p.unidad : '',
        nivel: c ? c.nivel : '',
        lote_control: c ? c.lote_control : '',
        lote_reactivo: x ? x.lote : '',
      };
    });
  }, [data]);

  return (
    <DataContext.Provider value={{ data, ev, cargando, error, refresh }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
