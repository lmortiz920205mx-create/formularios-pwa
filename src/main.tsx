import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { db } from './storage/db.ts';
import { ANEXO2_VERSION } from './data/anexo2.ts';
import { SHEETS_URL } from './config.ts';
import { submissionsRepo } from './storage/submissionsRepo.ts';
import { CEDULAS_VERSION } from './data/cedulas.ts';
import { templatesRepo } from './storage/templatesRepo.ts';
import { errorMessage } from './lib/format.ts';
import './index.css';

const root = createRoot(document.getElementById('root')!);

async function boot() {
  try {
    await db.open(); // falla en algunos modos privados o si el navegador bloquea IndexedDB
  } catch (e) {
    root.render(
      <div className="mx-auto max-w-md p-6">
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
          <p className="font-semibold">No se pudo abrir el almacenamiento local.</p>
          <p className="mt-1 text-sm">
            La app necesita IndexedDB para guardar tus datos. Sal del modo privado o revisa los permisos del navegador. ({errorMessage(e)})
          </p>
        </div>
      </div>,
    );
    return;
  }

  // Primera apertura: deja lista la plantilla del Anexo 2 (una sola vez; si luego se borra, no reaparece sola).
  try {
    if (!localStorage.getItem('anexo2-installed')) {
      await templatesRepo.installAnexo2();
      localStorage.setItem('anexo2-installed', '1');
    }
    // Si la definición del Anexo 2 cambió en esta versión de la app, actualiza la copia local.
    if (localStorage.getItem('anexo2-version') !== String(ANEXO2_VERSION)) {
      await templatesRepo.upgradeAnexo2();
      localStorage.setItem('anexo2-version', String(ANEXO2_VERSION));
    }
  } catch {
    /* no es crítico: queda el botón "Cargar Anexo 2" */
  }

  // Cédulas de recorrido: se instalan o actualizan cuando cambia su versión.
  try {
    const v = localStorage.getItem('cedulas-version');
    if (v !== String(CEDULAS_VERSION)) {
      await templatesRepo.installCedulas({ upgrade: v !== null });
      localStorage.setItem('cedulas-version', String(CEDULAS_VERSION));
    }
  } catch {
    /* no es crítico: queda el botón "Cargar cédulas de recorrido" */
  }

  // Primera vez con un servidor real (o si cambia su dirección): se vuelve a subir todo lo del teléfono.
  try {
    const servidor = SHEETS_URL || 'simulado';
    const anterior = localStorage.getItem('servidor-sync');
    if (anterior !== servidor) {
      if (servidor !== 'simulado') await submissionsRepo.requeueAll();
      localStorage.setItem('servidor-sync', servidor);
    }
  } catch {
    /* no es crítico: se puede reenviar con "Sincronizar ahora" */
  }

  // Pide almacenamiento persistente para que el navegador no borre los datos por falta de espacio.
  void navigator.storage?.persist?.();

  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();
