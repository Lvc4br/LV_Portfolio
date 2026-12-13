import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchViewerModelBuffer } from "./viewerModelFetch.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function response(bytes, { status = 200, contentLength = String(bytes.byteLength) } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => name.toLowerCase() === "content-length" ? contentLength : null },
    body: new ReadableStream({
      start(controller) {
        if (bytes.byteLength) controller.enqueue(bytes);
        controller.close();
      },
    }),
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

  it("rejects oversized downloads from Content-Length before reading the body", async () => {
    const arrayBuffer = vi.fn();
    const fetchImpl = vi.fn().mockResolvedValue({
      ...response(new Uint8Array()),
      headers: { get: () => "5" },
      arrayBuffer,
    });

    await expect(fetchViewerModelBuffer("/models/oversized.glb", { fetchImpl, maxBytes: 4 })).rejects.toThrow(/limite configurado/);
    expect(arrayBuffer).not.toHaveBeenCalled();
  });

  it("rejects oversized response streams and cancels the reader", async () => {
    const cancel = vi.fn();
    const releaseLock = vi.fn();
    const read = vi.fn()
      .mockResolvedValueOnce({ done: false, value: new Uint8Array([1, 2, 3]) })
      .mockResolvedValueOnce({ done: false, value: new Uint8Array([4, 5]) });
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => null },
      body: { getReader: () => ({ read, cancel, releaseLock }) },
    });

    await expect(fetchViewerModelBuffer("/models/stream.glb", { fetchImpl, maxBytes: 4 })).rejects.toThrow(/limite configurado/);
    expect(cancel).toHaveBeenCalledOnce();
    expect(releaseLock).toHaveBeenCalledOnce();
  });

  it("fails closed when a readable response stream is unavailable", async () => {
    const arrayBuffer = vi.fn();
    const fetchImpl = vi.fn().mockResolvedValue({
      ...response(new Uint8Array([1, 2, 3, 4, 5]), { contentLength: null }),
      body: null,
      arrayBuffer,
    });

    await expect(fetchViewerModelBuffer("/models/unbounded.glb", { fetchImpl, maxBytes: 4 })).rejects.toThrow(/impor o limite de tamanho/);
    expect(arrayBuffer).not.toHaveBeenCalled();
  });

  it("aborts stalled downloads at the configured timeout", async () => {
    vi.useFakeTimers();
    let requestSignal;
    const fetchImpl = vi.fn((_url, options) => new Promise((_resolve, reject) => {
      requestSignal = options.signal;
      options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));

    const pending = fetchViewerModelBuffer("/models/slow.glb", { fetchImpl, timeoutMs: 25 });
    const rejection = expect(pending).rejects.toThrow(/tempo limite/);
    await vi.advanceTimersByTimeAsync(25);

    await rejection;
    expect(requestSignal.aborted).toBe(true);
  });
});
