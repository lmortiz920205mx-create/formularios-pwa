import { ApiError, NetworkError, type ApiClient, type SubmissionPayload, type SubmitResult } from './types.ts';

const TIMEOUT_MS = 30_000;

export function createHttpApi(baseUrl: string, token?: string): ApiClient {
  const root = baseUrl.replace(/\/+$/, '');

  return {
    async submit(p: SubmissionPayload): Promise<SubmitResult> {
      const form = new FormData();
      const { files, ...rest } = p;
      form.append('payload', JSON.stringify({ ...rest, files: files.map(({ blob: _blob, ...meta }) => meta) }));
      for (const f of files) form.append(`file:${f.mediaId}`, f.blob, f.filename);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      let res: Response;
      try {
        res = await fetch(`${root}/submissions`, {
          method: 'POST',
          body: form,
          headers: {
            'Idempotency-Key': p.revision ? `${p.id}:r${p.revision}` : p.id,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          signal: controller.signal,
        });
      } catch (e) {
        throw new NetworkError(e instanceof Error ? e.message : 'Error de red');
      } finally {
        clearTimeout(timer);
      }

      if (!res.ok) {
        const text = (await res.text().catch(() => '')).slice(0, 300);
        const retryable = res.status >= 500 || res.status === 408 || res.status === 429;
        throw new ApiError(res.status, text || `HTTP ${res.status} ${res.statusText}`, retryable);
      }

      const data = (await res.json().catch(() => ({}))) as { id?: string; serverId?: string };
      return { serverId: String(data.id ?? data.serverId ?? p.id) };
    },
  };
}
