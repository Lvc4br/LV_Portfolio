export const MAX_VIEWER_MODEL_BYTES = 100 * 1024 * 1024;
export const VIEWER_MODEL_TIMEOUT_MS = 20_000;

function createSizeLimitError() {
  return new Error("O modelo 3D excede o limite configurado do visualizador (100 MB).");
}

async function readBoundedResponse(response, maxBytes) {
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    const chunks = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          throw createSizeLimitError();
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock?.();
    }

    const result = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result.buffer;
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > maxBytes) throw createSizeLimitError();
  return buffer;
}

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
      throw createSizeLimitError();
    }

    return await readBoundedResponse(response, maxBytes);
  } catch (error) {
    if (timedOut) {
      throw new Error("O carregamento do modelo 3D excedeu o tempo limite.", { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
