import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchViewerModelBuffer, MAX_VIEWER_MODEL_BYTES } from "./viewerModelFetch.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function response(bytes, { status = 200, contentLength = String(bytes.byteLength) } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => name.toLowerCase() === "content-length" ? contentLength : null },
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  };
}

describe("viewer model download guards", () => {
  it("downloads a model and sends a GET request with an abort signal", async () => {
    const bytes = new Uint8Array([1, 2, 3, 4]);
    const fetchImpl = vi.fn().mockResolvedValue(response(bytes));

    await expect(fetchViewerModelBuffer("/models/demo.glb", { fetchImpl })).resolves.toEqual(bytes.buffer);
    expect(fetchImpl).toHaveBeenCalledWith("/models/demo.glb", {
      method: "GET",
      signal: expect.any(AbortSignal),
    });
  });

  it("rejects unsuccessful HTTP responses with the status code", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(response(new Uint8Array(), { status: 503 }));

    await expect(fetchViewerModelBuffer("/models/unavailable.glb", { fetchImpl })).rejects.toThrow("HTTP 503");
  });

  it("rejects oversized downloads from the Content-Length header before reading the body", async () => {
    const arrayBuffer = vi.fn();
    const fetchImpl = vi.fn().mockResolvedValue({
      ...response(new Uint8Array()),
      headers: { get: () => String(MAX_VIEWER_MODEL_BYTES + 1) },
      arrayBuffer,
    });

    await expect(fetchViewerModelBuffer("/models/oversized.glb", { fetchImpl })).rejects.toThrow(/100 MB/);
    expect(arrayBuffer).not.toHaveBeenCalled();
  });

  it("rejects oversized bodies even when the server omits Content-Length", async () => {
    const bytes = new Uint8Array(MAX_VIEWER_MODEL_BYTES + 1);
    const fetchImpl = vi.fn().mockResolvedValue(response(bytes, { contentLength: null }));

    await expect(fetchViewerModelBuffer("/models/oversized.glb", { fetchImpl })).rejects.toThrow(/100 MB/);
  });

  it("aborts stalled downloads at the configured timeout", async () => {
    vi.useFakeTimers();
    let requestSignal;
    const fetchImpl = vi.fn((_url, options) => new Promise((_resolve, reject) => {
      requestSignal = options.signal;
      options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));

    const pending = fetchViewerModelBuffer("/models/slow.glb", { fetchImpl, timeoutMs: 25 });
    await vi.advanceTimersByTimeAsync(25);

    await expect(pending).rejects.toThrow(/20 segundos/);
    expect(requestSignal.aborted).toBe(true);
  });
});
