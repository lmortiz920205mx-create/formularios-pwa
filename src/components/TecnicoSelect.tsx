import { useState } from 'react';
import { CEDULAS } from '../data/cedulasData.ts';
import { mismoTecnico, setTecnico, TECNICOS_PROGRAMADOS } from '../lib/tecnico.ts';
import { Button } from './ui.tsx';

/** Pantalla "¿Quién eres?": se muestra al abrir la app hasta que se elige la técnica(o) de este teléfono. */
export function TecnicoSelect({ actual, onCancel, onDone }: { actual?: string | null; onCancel?: () => void; onDone?: () => void }) {
  const [otro, setOtro] = useState('');
  const elegir = (nombre: string) => {
    setTecnico(nombre);
    onDone?.();
  };
  const recorridos = (t: string) => CEDULAS.filter((c) => mismoTecnico(t, c.tecnico)).length;

  return (
    <div className="mx-auto max-w-md space-y-4 py-4">
      <div>
        <h2 className="text-xl font-semibold">¿Quién usa este teléfono?</h2>
        <p className="text-sm text-slate-500">Verás solo tus cédulas de recorrido. Puedes cambiarlo después tocando tu nombre arriba.</p>
      </div>

      <div className="space-y-2">
        {TECNICOS_PROGRAMADOS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => elegir(t)}
            className={`card flex w-full items-center justify-between text-left ${actual && mismoTecnico(actual, t) ? 'ring-2 ring-blue-600' : ''}`}
          >
            <span className="font-semibold">{t}</span>
            <span className="text-sm text-slate-500">{recorridos(t)} recorridos</span>
          </button>
        ))}
      </div>

      <form
        className="card space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (otro.trim()) elegir(otro);
        }}
      >
        <label htmlFor="tecnico-otro" className="block font-medium">
          Otra técnica(o): escribe tu nombre
        </label>
        <input
          id="tecnico-otro"
          value={otro}
          onChange={(e) => setOtro(e.target.value)}
          maxLength={100}
          autoComplete="name"
          placeholder="Nombre como aparece en la programación"
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />
        <Button type="submit" variant="primary" disabled={!otro.trim()}>
          Continuar
        </Button>
        <p className="text-xs text-slate-500">Si aún no tienes recorridos cargados en la app, usa la “Cédula de recorrido (en blanco)”.</p>
      </form>

      {onCancel && (
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      )}
    </div>
  );
}
