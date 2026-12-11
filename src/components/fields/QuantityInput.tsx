import { isQuantity, parseNumber, quantityChoices } from '../../lib/validation.ts';
import type { FieldValue, FormField, QuantityValue } from '../../types.ts';

interface Props {
  field: FormField;
  value: FieldValue;
  common: { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined; 'aria-label'?: string };
  className: string;
  /** Nombre accesible del selector de medida (por defecto usa la etiqueta del campo). */
  unitLabel?: string;
  onChange: (v: FieldValue) => void;
}

/** Evita colas de decimales tipo 0.30000000000000004 al sumar incrementos. */
const round = (n: number) => Math.round(n * 1e6) / 1e6;

/** Cantidad con botones −/+ y, si el campo tiene medidas configuradas, selector de unidad. */
export function QuantityInput({ field, value, common, className, unitLabel, onChange }: Props) {
  const units = field.units ?? [];
  const q: QuantityValue = isQuantity(value) ? value : { amount: '', unit: units[0] };
  const unit = q.unit && units.includes(q.unit) ? q.unit : units[0];
  const step = field.step && field.step > 0 ? field.step : 1;
  const current = parseNumber(q.amount);

  const set = (amount: number | string, u = unit) => onChange({ amount, unit: u });

  const bump = (dir: -1 | 1) => {
    // Vacío: "+" salta al primer valor útil (el mínimo si es positivo, si no un incremento); "−" al mínimo.
    const firstUp = field.min !== undefined && field.min > 0 ? field.min : step;
    let n = Number.isFinite(current) ? round(current + dir * step) : dir > 0 ? firstUp : field.min ?? 0;
    if (field.min !== undefined) n = Math.max(field.min, n);
    if (field.max !== undefined) n = Math.min(field.max, n);
    set(n);
  };

  const choices = quantityChoices(field);

  const unitControl =
    units.length === 1 ? (
      <span className="self-center px-1 text-sm text-slate-600">{units[0]}</span>
    ) : units.length > 1 ? (
      <select aria-label={unitLabel ?? `Medida de ${field.label}`} className="input w-auto shrink-0" value={unit} onChange={(e) => set(q.amount, e.target.value)}>
        {units.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    ) : null;

  // Con mínimo y máximo: lista de valores (p. ej. 1 al 10) en vez de botones.
  if (choices) {
    const selected = Number.isFinite(current) && choices.includes(current) ? String(current) : '';
    return (
      <div className="flex items-stretch gap-2">
        <select {...common} className={`${className} min-w-0 flex-1`} value={selected} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))}>
          <option value="">Cantidad…</option>
          {choices.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        {unitControl}
      </div>
    );
  }

  const atMin = Number.isFinite(current) && field.min !== undefined && current <= field.min;
  const atMax = Number.isFinite(current) && field.max !== undefined && current >= field.max;
  const btn = 'h-11 w-11 shrink-0 rounded-lg border border-slate-300 bg-white text-xl font-semibold text-slate-700 active:bg-slate-100 disabled:opacity-40';

  return (
    <div className="flex items-stretch gap-2">
      <button type="button" className={btn} aria-label="Disminuir cantidad" disabled={atMin} onClick={() => bump(-1)}>
        −
      </button>
      <input
        {...common}
        className={`${className} min-w-0 flex-1 text-center`}
        type="text"
        inputMode="decimal"
        value={q.amount === undefined || q.amount === null ? '' : String(q.amount)}
        onChange={(e) => set(e.target.value)}
      />
      <button type="button" className={btn} aria-label="Aumentar cantidad" disabled={atMax} onClick={() => bump(1)}>
        +
      </button>
      {unitControl}
    </div>
  );
}
