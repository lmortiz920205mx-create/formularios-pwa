import { useMemo } from 'react';
import { PdfShareButtons } from './PdfShareButtons.tsx';
import type { FormTemplate, FormValues, Submission } from '../types.ts';

/**
 * Antes del recorrido: genera la cédula prellenada (con lo capturado hasta ahora) en PDF marcada
 * "Para autorización del recorrido", para compartirla por WhatsApp sin tener que enviar el formulario.
 */
export function CedulaAutorizacion({ template, values }: { template: FormTemplate; values: FormValues }) {
  // Respuesta provisional (no se guarda): cambia cuando cambian los datos, así el PDF siempre está al día.
  const sub = useMemo<Submission>(() => {
    const now = Date.now();
    return {
      id: `autorizacion-${template.id}`,
      templateId: template.id,
      templateName: template.name,
      templateVersion: template.version,
      fieldsSnapshot: template.fields,
      values,
      createdAt: now,
      updatedAt: now,
      status: 'pending',
      attempts: 0,
    };
  }, [template, values]);

  return (
    <details className="card">
      <summary className="cursor-pointer font-medium text-blue-800">📤 Compartir cédula prellenada para autorización</summary>
      <div className="mt-3 space-y-2">
        <p className="text-sm text-slate-600">
          Genera la cédula con los datos programados y lo que ya capturaste, marcada “Para autorización del recorrido”, para enviarla por WhatsApp antes de salir.
          No se envía el formulario: lo sigues llenando después.
        </p>
        <PdfShareButtons sub={sub} autorizacion />
      </div>
    </details>
  );
}
