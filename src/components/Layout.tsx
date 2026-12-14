import { useState, type ReactNode } from 'react';
import { TecnicoSelect } from './TecnicoSelect.tsx';
import { mismoTecnico, useTecnico } from '../lib/tecnico.ts';
import { useLiveQuery } from 'dexie-react-hooks';
import { EN_LINEA } from '../config.ts';
import { sesionValida, sessionRepo } from '../storage/sessionRepo.ts';
import { Spinner } from './ui.tsx';
import { ConnectionBadge } from './ConnectionBadge.tsx';
import { AdminButton } from './AdminButton.tsx';
import { navigate } from '../lib/router.ts';
import { useSyncCounts } from '../hooks/useSyncCounts.ts';

function NavLink({ to, active, children }: { to: string; active: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      aria-current={active ? 'page' : undefined}
      className={`flex-1 px-3 py-2 text-sm font-medium ${active ? 'border-b-2 border-blue-700 text-blue-800' : 'text-slate-600'}`}
    >
      {children}
    </button>
  );
}

export function Layout({ section, children }: { section: 'forms' | 'responses'; children: ReactNode }) {
  const { error } = useSyncCounts();
  const tecnico = useTecnico();
  const [cambiando, setCambiando] = useState(false);
  // Con servidor: hace falta una sesión vigente del mismo técnico (si vence, se vuelve a pedir la contraseña).
  const sesion = useLiveQuery(() => (EN_LINEA ? sessionRepo.get() : Promise.resolve(null)), []);
  const sinSesion = EN_LINEA && !(sesionValida(sesion) && tecnico !== null && mismoTecnico(tecnico, sesion.nombre));
  const elegir = !tecnico || cambiando || sinSesion;

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-3">
          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-tight text-blue-800">Formularios</h1>
            {tecnico && (
              <button
                type="button"
                onClick={() => setCambiando(true)}
                className="block max-w-full truncate text-xs text-slate-600 underline decoration-dotted"
                title="Cambiar de técnica(o)"
              >
                👤 {tecnico} · cambiar
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <AdminButton />
            <ConnectionBadge />
          </div>
        </div>
        <nav className="flex">
          <NavLink to="/" active={section === 'forms'}>
            Formularios
          </NavLink>
          <NavLink to="/responses" active={section === 'responses'}>
            Respuestas{error > 0 ? ` (${error} con error)` : ''}
          </NavLink>
        </nav>
      </header>

      <main className="flex-1 px-4 py-4">
        {EN_LINEA && sesion === undefined ? (
          <Spinner label="Cargando…" />
        ) : elegir ? (
          <TecnicoSelect
            actual={tecnico}
            onCancel={tecnico ? () => setCambiando(false) : undefined}
            onDone={() => setCambiando(false)}
          />
        ) : (
          children
        )}
      </main>
    </div>
  );
}
