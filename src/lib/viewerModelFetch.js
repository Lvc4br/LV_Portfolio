export const MAX_VIEWER_MODEL_BYTES = 100 * 1024 * 1024;
export const VIEWER_MODEL_TIMEOUT_MS = 20_000;

export async function fetchViewerModelBuffer(
  url,
  {
    fetchImpl = fetch,
    timeoutMs = VIEWER_MODEL_TIMEOUT_MS,
    maxBytes = MAX_VIEWER_MODEL_BYTES,
  } = {},
) {
  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchImpl(url, { method: "GET", signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Não foi possível carregar o modelo 3D (HTTP ${response.status}).`);
    }

    const declaredLength = Number(response.headers?.get?.("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new Error("O modelo 3D excede o limite de 100 MB do visualizador.");
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > maxBytes) {
      throw new Error("O modelo 3D excede o limite de 100 MB do visualizador.");
    }
    return buffer;
  } catch (error) {
    if (timedOut) {
      throw new Error("O carregamento do modelo 3D excedeu o limite de 20 segundos.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
