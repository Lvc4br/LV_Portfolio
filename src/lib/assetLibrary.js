import catalogSeed from "../../assets/catalog.json";
import cubeModelUrl from "../../assets/cubo.glb?url";
import { fetchPublishedModels } from "./portfolioApi.js";

const DB_NAME = "atelier-silver-assets";
const DB_VERSION = 2;
const STORE_NAME = "assets";
const META_STORE_NAME = "meta";
const getSeedAssets = () => (catalogSeed.assets || []).map((asset) => ({
  ...asset,
  file: asset.id === "cube-test-001" ? cubeModelUrl : asset.file,
}));

function openDatabase() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("category", "category", { unique: false });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
      if (!database.objectStoreNames.contains(META_STORE_NAME)) {
        database.createObjectStore(META_STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Não foi possível abrir o IndexedDB."));
    request.onblocked = () => reject(new Error("O IndexedDB está bloqueado por outra aba. Feche outras abas deste portfólio e tente novamente."));
  });
}

function transaction(database, mode, operation, storeName = STORE_NAME) {
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    try {
      result = operation(store);
    } catch (error) {
      try { tx.abort(); } catch { /* transaction may already be inactive */ }
      reject(error);
      return;
    }
    tx.oncomplete = () => resolve(result?.result ?? result);
    tx.onerror = () => reject(tx.error || new Error("Falha ao acessar a biblioteca."));
    tx.onabort = () => reject(tx.error || new Error("Operação cancelada."));
  });
}

async function requestAll(database) {
  return transaction(database, "readonly", (store) => store.getAll());
}

async function seedCatalog(database) {
  const current = await requestAll(database);
  const marker = await transaction(database, "readonly", (store) => store.get("catalog-seeded"), META_STORE_NAME);
  if (marker?.value === true) {
    const existingCube = current.find((asset) => asset.id === "cube-test-001");
    if (existingCube?.file === "/assets/cubo.glb") {
      const migratedCube = { ...existingCube, file: cubeModelUrl, updatedAt: new Date().toISOString() };
      await transaction(database, "readwrite", (store) => store.put(migratedCube));
      return current.map((asset) => asset.id === migratedCube.id ? migratedCube : asset);
    }
    return current;
  }
  if (current.length) {
    await transaction(database, "readwrite", (store) => store.put({ key: "catalog-seeded", value: true }), META_STORE_NAME);
    return current;
  }
  const now = new Date().toISOString();
  const records = getSeedAssets().map((asset) => ({
    ...asset,
    createdAt: now,
    updatedAt: now,
    source: "catalog",
    storage: "remote",
  }));
  for (const record of records) {
    await transaction(database, "readwrite", (store) => store.put(record));
  }
  await transaction(database, "readwrite", (store) => store.put({ key: "catalog-seeded", value: true }), META_STORE_NAME);
  return records;
}

export async function listAssets() {
  const loadRemote = async () => {
    try {
      return await fetchPublishedModels();
    } catch (error) {
      console.warn("Catálogo público indisponível; usando os assets locais.", error);
      return [];
    }
  };

  const remotePromise = loadRemote();
  let database;
  try {
    database = await openDatabase();
  } catch (error) {
    console.warn("IndexedDB indisponível; exibindo catálogo remoto e modelos de demonstração.", error);
    const remote = await remotePromise;
    const remoteSlugs = new Set(remote.map((asset) => asset.slug).filter(Boolean));
    return [...remote, ...getSeedAssets().filter((asset) => !asset.slug || !remoteSlugs.has(asset.slug))];
  }

  if (!database) {
    const remote = await remotePromise;
    const remoteSlugs = new Set(remote.map((asset) => asset.slug).filter(Boolean));
    return [...remote, ...getSeedAssets().filter((asset) => !asset.slug || !remoteSlugs.has(asset.slug))];
  }

  try {
    const [records, remote] = await Promise.all([seedCatalog(database), remotePromise]);
    const remoteSlugs = new Set(remote.map((asset) => asset.slug).filter(Boolean));
    const local = records.filter((asset) => asset.source !== "backend" && (!asset.slug || !remoteSlugs.has(asset.slug)));
    return [...remote, ...local].sort((a, b) => {
      if (a.source === "backend" && b.source !== "backend") return -1;
      if (b.source === "backend" && a.source !== "backend") return 1;
      return (b.updatedAt || "").localeCompare(a.updatedAt || "");
    });
  } catch (error) {
    console.warn("Não foi possível ler o IndexedDB; exibindo catálogo remoto e modelos de demonstração.", error);
    const remote = await remotePromise;
    const remoteSlugs = new Set(remote.map((asset) => asset.slug).filter(Boolean));
    return [...remote, ...getSeedAssets().filter((asset) => !asset.slug || !remoteSlugs.has(asset.slug))];
  } finally {
    database.close();
  }
}

export async function saveAsset(asset, file = null) {
  const database = await openDatabase();
  if (!database) throw new Error("Este navegador não oferece IndexedDB. A importação local não está disponível.");
  const now = new Date().toISOString();
  const record = {
    ...asset,
    id: asset.id || (crypto.randomUUID?.() ?? `asset-${Date.now()}`),
    createdAt: asset.createdAt || now,
    updatedAt: now,
    storage: file ? "indexeddb" : (asset.storage || "remote"),
    fileBlob: file || asset.fileBlob || null,
  };
  try {
    await transaction(database, "readwrite", (store) => store.put(record));
    return record;
  } finally {
    database.close();
  }
}

export async function removeAsset(id) {
  const database = await openDatabase();
  if (!database) throw new Error("IndexedDB não está disponível.");
  try {
    await transaction(database, "readwrite", (store) => store.delete(id));
  } finally {
    database.close();
  }
}

export async function getAssetFile(asset) {
  if (asset.fileBlob instanceof Blob) return asset.fileBlob;
  if (!asset.file) throw new Error("Este asset não possui arquivo associado.");
  const response = await fetch(asset.file);
  if (!response.ok) throw new Error(`Não foi possível carregar o arquivo: ${response.status}`);
  return response.blob();
}

export async function exportCatalog(assets) {
  const documents = assets.map(({ fileBlob, ...asset }) => ({
    ...asset,
    fileBlob: undefined,
    hasLocalFile: Boolean(fileBlob),
  }));
  return new Blob([JSON.stringify({
    schemaVersion: "1.0.0",
    library: "Atelier Silver Asset Library",
    exportedAt: new Date().toISOString(),
    assets: documents,
  }, null, 2)], { type: "application/json" });
}

export async function importCatalogFile(file) {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("O catálogo excede o limite de 5 MB.");
  }
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error("O arquivo não contém um JSON válido.");
  }
  if (!parsed || !Array.isArray(parsed.assets) || parsed.assets.length > 1000) {
    throw new Error("O arquivo não contém uma coleção válida de até 1.000 assets.");
  }
  const imported = [];
  for (const item of parsed.assets) {
    if (!item || typeof item.name !== "string" || typeof item.format !== "string") continue;
    const newId = crypto.randomUUID?.() ?? `asset-${Date.now()}-${imported.length}`;
    imported.push(await saveAsset({
      ...item,
      sourceId: item.id || null,
      id: newId,
      // Catalog JSON contains metadata only; never trust a path or URL imported from it.
      file: null,
      relations: Array.isArray(item.relations) ? item.relations : [],
      tags: Array.isArray(item.tags) ? item.tags : [],
      fileBlob: null,
      hasLocalFile: false,
    }));
  }
  return imported.length;
}

export async function validateGlbFile(file) {
  if (!file || typeof file.slice !== "function" || typeof file.size !== "number") {
    throw new Error("Arquivo GLB inválido.");
  }
  if (file.size > 100 * 1024 * 1024) {
    throw new Error("O arquivo excede o limite de 100 MB desta biblioteca local.");
  }
  if (file.size < 20) throw new Error("O arquivo GLB está incompleto ou corrompido.");

  const header = new DataView(await file.slice(0, 12).arrayBuffer());
  if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2 || header.getUint32(8, true) !== file.size) {
    throw new Error("O arquivo não possui um cabeçalho GLB 2.0 válido.");
  }

  let offset = 12;
  let chunkIndex = 0;
  let jsonText = "";
  let binaryLength = null;
  while (offset < file.size) {
    if (offset + 8 > file.size) throw new Error("O arquivo GLB contém um cabeçalho de bloco incompleto.");
    const chunkHeader = new DataView(await file.slice(offset, offset + 8).arrayBuffer());
    const chunkLength = chunkHeader.getUint32(0, true);
    const chunkType = chunkHeader.getUint32(4, true);
    const chunkStart = offset + 8;
    const chunkEnd = chunkStart + chunkLength;
    if (chunkLength % 4 !== 0 || chunkEnd > file.size) throw new Error("O arquivo GLB contém um bloco com tamanho inválido.");

    if (chunkIndex === 0) {
      if (chunkType !== 0x4e4f534a || chunkLength < 4) throw new Error("O primeiro bloco JSON do arquivo GLB é inválido.");
      jsonText = await file.slice(chunkStart, chunkEnd).text();
    } else if (chunkType === 0x4e4f534a) {
      throw new Error("O arquivo GLB não pode conter mais de um bloco JSON.");
    } else if (chunkType === 0x004e4942) {
      if (binaryLength !== null || chunkIndex !== 1) throw new Error("O bloco binário GLB está duplicado ou fora de ordem.");
      binaryLength = chunkLength;
    }
    offset = chunkEnd;
    chunkIndex += 1;
  }
  if (offset !== file.size || chunkIndex === 0) throw new Error("A estrutura de blocos do arquivo GLB está incompleta.");

  let document;
  try { document = JSON.parse(jsonText.trim()); }
  catch { throw new Error("O bloco JSON do arquivo GLB está corrompido."); }
  if (document?.asset?.version !== "2.0") throw new Error("O documento GLB não declara asset.version 2.0.");

  const buffers = Array.isArray(document.buffers) ? document.buffers : [];
  const embeddedBuffers = buffers.filter((buffer) => buffer && typeof buffer === "object" && !buffer.uri);
  if (embeddedBuffers.length > 1) throw new Error("O GLB declara mais de um buffer binário incorporado.");
  if (embeddedBuffers.length === 1) {
    const byteLength = embeddedBuffers[0].byteLength;
    if (!Number.isSafeInteger(byteLength) || byteLength < 0 || binaryLength === null || byteLength > binaryLength) {
      throw new Error("O bloco binário não corresponde ao buffer declarado no documento GLB.");
    }
  } else if (binaryLength !== null) {
    throw new Error("O arquivo contém um bloco binário sem buffer incorporado correspondente no JSON.");
  }
  return true;
}
export function createAssetDocument(file, metadata = {}) {
  const id = crypto.randomUUID?.() ?? `asset-${Date.now()}`;
  const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
  return {
    id,
    name: metadata.name || file.name.replace(/\.[^.]+$/, ""),
    type: "model-3d",
    format: extension,
    category: metadata.category || "Imported",
    tags: metadata.tags || [],
    file: null,
    version: "1.0.0",
    metadata: { fileName: file.name, size: file.size, mimeType: file.type || "application/octet-stream" },
    relations: [],
  };
}
