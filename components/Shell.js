'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

const MENU = [
  { href: '/', texto: 'Inicio', icono: '🏠' },
  { href: '/pruebas', texto: 'Pruebas', icono: '🧪' },
  { href: '/reactivos', texto: 'Reactivos', icono: '📦' },
  { href: '/controles', texto: 'Materiales de control', icono: '🎯' },
  { href: '/resultados', texto: 'Registrar resultados', icono: '✍️' },
  { href: '/grafica', texto: 'Gráfica Levey-Jennings', icono: '📈' },
  { href: '/reporte', texto: 'Reporte semanal', icono: '📋' },
];

export default function Shell({ children }) {
  const { user, cargando } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);

  const enLogin = pathname === '/login';

  useEffect(() => {
    if (cargando) return;
    if (!user && !enLogin) router.replace('/login');
    if (user && enLogin) router.replace('/');
  }, [user, cargando, enLogin, router]);

  useEffect(() => {
    setAbierto(false);
  }, [pathname]);

  if (cargando) return <div className="pantalla-centro">Cargando…</div>;
  if (!user && !enLogin) return <div className="pantalla-centro">Redirigiendo…</div>;
  if (enLogin) return <>{children}</>;

  async function salir() {
    await supabase.auth.signOut();
    router.replace('/login');
  }

  return (
    <div className="app">
      <header className="barra">
        <button
          className="btn-menu"
          aria-label="Abrir menú"
          onClick={() => setAbierto(!abierto)}
        >
          ☰
        </button>
        <span className="marca">🧪 LabControl</span>
      </header>

      <nav className={`menu ${abierto ? 'abierto' : ''}`}>
        <div className="menu-marca">🧪 LabControl</div>
        {MENU.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={pathname === m.href ? 'activo' : ''}
          >
            <span className="icono">{m.icono}</span>
            {m.texto}
          </Link>
        ))}
        <div className="menu-pie">
          <div className="correo" title={user.email}>{user.email}</div>
          <button className="btn btn-sec" onClick={salir}>Cerrar sesión</button>
        </div>
      </nav>

      {abierto && <div className="fondo-menu" onClick={() => setAbierto(false)} />}

      <main className="contenido">{children}</main>
    </div>
  );
}
