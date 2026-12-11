import type { ReactNode } from 'react';
import { PhotoInput } from './PhotoInput.tsx';
import { SignaturePad } from './SignaturePad.tsx';
import { GpsInput } from './GpsInput.tsx';
import { QuantityInput } from './QuantityInput.tsx';
import { isMediaRef, isQuantityMap, quantityChoices } from '../../lib/validation.ts';
import type { FieldValue, FormField, QuantityValue } from '../../types.ts';

interface Props {
  field: FormField;
  value: FieldValue;
  error?: string;
  /** Dueño de los archivos mientras es borrador (= id de la plantilla). */
  ownerId: string;
  onChange: (v: FieldValue) => void;
  /** Casillas con cantidad por opción: mapa opción → cantidad y su setter. */
  qty?: FieldValue;
  onQtyChange?: (v: FieldValue) => void;
}

/** Renderiza un campo según su tipo, con etiqueta, ayuda y mensaje de error accesibles. */
export function FieldInput({ field, value, error, ownerId, onChange, qty, onQtyChange }: Props) {
  if (field.type === 'section') {
    return (
      <div className="pt-6">
        <h3 className="border-b-2 border-blue-700 pb-1 text-base font-bold text-blue-800">{field.label}</h3>
        {field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}
      </div>
    );
  }
  const id = `field-${field.id}`;
  const errId = `${id}-err`;
  const invalid = Boolean(error);
  const common = { id, 'aria-invalid': invalid, 'aria-describedby': invalid ? errId : undefined } as const;
  const cls = `input ${invalid ? 'input-error' : ''}`;
  const options = field.options ?? [];

  let control: ReactNode = null;
  switch (field.type) {
    case 'text':
      if (field.gps) {
        control = <GpsInput common={common} className={cls} maxLength={field.maxLength} value={typeof value === 'string' ? value : ''} onChange={onChange} />;
        break;
      }
      control = (
        <input
          {...common}
          className={cls}
          type={field.format === 'email' ? 'email' : field.format === 'phone' ? 'tel' : 'text'}
          inputMode={field.format === 'phone' ? 'tel' : undefined}
          maxLength={field.maxLength}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case 'textarea':
      control = (
        <textarea
          {...common}
          className={cls}
          rows={4}
          maxLength={field.maxLength}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case 'number':
      control = (
        <input
          {...common}
          className={cls}
          type="number"
          inputMode="decimal"
          step="any"
          min={field.min}
          max={field.max}
          value={value === undefined || value === null ? '' : String(value)}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case 'quantity':
      control = <QuantityInput field={field} value={value} common={common} className={cls} onChange={onChange} />;
      break;
    case 'date':
      control = <input {...common} className={cls} type="date" value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'select':
      control = field.display === 'dropdown' ? (
        <select {...common} className={cls} value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecciona…</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <div id={id} role="radiogroup" aria-labelledby={`${id}-label`} className="space-y-1">
          {options.map((o) => (
            <label key={o} className="flex items-center gap-2 py-1">
              <input type="radio" name={id} className="h-5 w-5" checked={value === o} onChange={() => onChange(o)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      );
      break;
    case 'checkbox': {
      const selected = Array.isArray(value) ? value : [];
      const qtyMap = isQuantityMap(qty) ? qty : {};
      const withQty = Boolean(field.optionQuantity && onQtyChange);
      const toggle = (o: string, checked: boolean) => {
        onChange(checked ? [...selected, o] : selected.filter((x) => x !== o));
        // Al marcar, propone la primera cantidad posible y la primera medida (se conserva lo ya capturado).
        if (checked && withQty && !qtyMap[o]) {
          const first = quantityChoices(field)?.[0] ?? field.min ?? '';
          onQtyChange!({ ...qtyMap, [o]: { amount: first, unit: field.units?.[0] } });
        }
      };
      control = (
        <div id={id} role="group" aria-labelledby={`${id}-label`} className="space-y-1">
          {options.map((o, i) => {
            const checked = selected.includes(o);
            return (
              <div key={o}>
                <label className="flex items-center gap-2 py-1">
                  <input type="checkbox" className="h-5 w-5" checked={checked} onChange={(e) => toggle(o, e.target.checked)} />
                  <span>{o}</span>
                </label>
                {withQty && checked && (
                  <div className="mb-2 ml-7">
                    <QuantityInput
                      field={field}
                      value={qtyMap[o]}
                      common={{ id: `${id}-q${i}`, 'aria-invalid': invalid, 'aria-describedby': invalid ? errId : undefined, 'aria-label': `Cantidad de ${o}` }}
                      className={cls}
                      unitLabel={`Medida de ${o}`}
                      onChange={(v) => onQtyChange!({ ...qtyMap, [o]: v as QuantityValue })}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
      break;
    }
    case 'signature':
      control = <SignaturePad id={id} ownerId={ownerId} value={isMediaRef(value) ? value : null} onChange={onChange} invalid={invalid} />;
      break;
    case 'photo':
      control = <PhotoInput id={id} ownerId={ownerId} value={isMediaRef(value) ? value : null} onChange={onChange} invalid={invalid} />;
      break;
  }

  return (
    <div className="space-y-1">
      <label id={`${id}-label`} htmlFor={id} className="block text-sm font-medium text-slate-800">
        {field.label}
        {field.required && <span className="ml-1 text-red-600" aria-hidden="true">*</span>}
        {!field.required && <span className="ml-1 text-xs font-normal text-slate-400">(opcional)</span>}
      </label>
      {field.help && <p className="text-xs text-slate-500">{field.help}</p>}
      {control}
      {error && (
        <p id={errId} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
