import { useState } from 'react';
import type { RespuestaNube } from '../api/sheetsApi.ts';
import { borrarDeNube, respuestasEnNube } from '../lib/sesion.ts';
import { errorMessage, formatDateTime } from '../lib/format.ts';
import { Button, ErrorBox, Notice, Spinner } from './ui.tsx';

/**
 * Administrador: todas las respuestas que hay en la hoja de Google (de todos los técnicos),
 * con opción de borrar cada una de la nube: su fila, su registro y sus fotos en Drive.
 */
export function RespuestasNube() {
  const [lista, setLista] = useState<RespuestaNube[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [borrando, setBorrando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      setLista((await respuestasEnNube()).sort((a, b) => b.recibida - a.recibida));
    } catch (e) {
      setError(navigator.onLine ? errorMessage(e) : 'Sin internet: no se puede consultar la nube.');
    } finally {
      setCargando(false);
    }
  };

  const borrar = async (r: RespuestaNube) => {
    const ok = confirm(
      `¿Borrar de la nube "${r.formulario}" de ${r.tecnico} (${formatDateTime(r.capturada)})?\n\n` +
        'Se quita su fila de la hoja de Google y sus fotos van a la papelera de Drive. No se puede deshacer desde la app.',
    );
    if (!ok) return;
    setBorrando(r.id);
    setError(null);
    setAviso(null);
    try {
      const { fotos } = await borrarDeNube(r.id);
      setLista((l) => l?.filter((x) => x.id !== r.id) ?? null);
      setAviso(`Respuesta borrada de la nube${fotos ? ` junto con ${fotos} foto${fotos === 1 ? '' : 's'}` : ''}.`);
    } catch (e) {
      setError(navigator.onLine ? errorMessage(e) : 'Sin internet: no se borró nada. Inténtalo con conexión.');
    } finally {
      setBorrando(null);
    }
  };

  const f = filtro.trim().toLowerCase();
  const visibles = lista?.filter((r) => !f || `${r.tecnico} ${r.formulario}`.toLowerCase().includes(f)) ?? [];

  return (
    <details
      className="card"
      onToggle={(e) => {
        if ((e.target as HTMLDetailsElement).open && lista === null && !cargando) void cargar();
      }}
    >
      <summary className="cursor-pointer font-semibold">☁️ Respuestas en la nube (todos los técnicos)</summary>
      <div className="mt-3 space-y-3">
        <p className="text-sm text-slate-600">Al borrar aquí se quita la respuesta de la hoja de Google y sus fotos de Drive, aunque se haya capturado en otro teléfono.</p>
        <div className="flex gap-2">
          <input
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar por técnico o formulario"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Button onClick={() => void cargar()} disabled={cargando}>
            Actualizar
          </Button>
        </div>
        {aviso && <Notice>{aviso}</Notice>}
        {error && <ErrorBox>{error}</ErrorBox>}
        {cargando ? (
          <Spinner label="Consultando la hoja…" />
        ) : lista && visibles.length === 0 ? (
          <p className="text-sm text-slate-500">{lista.length ? 'Ninguna coincide con la búsqueda.' : 'Aún no hay respuestas en la nube.'}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibles.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-2 py-2">
                <div className="min-w-0 text-sm">
                  <p className="font-medium">{r.formulario}</p>
                  <p className="text-xs text-slate-500">
                    {r.tecnico} · capturada {formatDateTime(r.capturada)}
                    {r.revision ? ` · editada ${r.revision} ${r.revision === 1 ? 'vez' : 'veces'}` : ''}
                  </p>
                  {r.carpeta && (
                    <a href={r.carpeta} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-800 underline">
                      Ver fotos
                    </a>
                  )}
                </div>
                <Button variant="ghost" disabled={borrando !== null} onClick={() => void borrar(r)}>
                  {borrando === r.id ? 'Borrando…' : 'Borrar'}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
