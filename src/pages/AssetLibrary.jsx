import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ThreeJSViewer from "../components/sections/ThreeJSViewer.jsx";
import {
  createAssetDocument,
  exportCatalog,
  getAssetFile,
  importCatalogFile,
  listAssets,
  removeAsset,
  saveAsset,
  validateGlbFile,
} from "../lib/assetLibrary.js";

const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

function documentPreview(asset) {
  const document = { ...asset };
  delete document.fileBlob;
  return JSON.stringify(document, null, 2);
}

export default function AssetLibrary() {
  const [assets, setAssets] = useState([]);
  const [selectedId, setSelectedId] = useState("cube-test-001");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [modelUrl, setModelUrl] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const fileInputRef = useRef(null);
  const catalogInputRef = useRef(null);
  const objectUrlRef = useRef(null);

  const refresh = useCallback(async (preferredId) => {
    setBusy(true);
    try {
      const records = await listAssets();
      setAssets(records);
      setSelectedId((current) => preferredId || (records.some((item) => item.id === current) ? current : records[0]?.id || ""));
      setMessage(records.length ? `${records.length} asset(s) disponíveis na biblioteca.` : "A biblioteca está vazia. Importe seu primeiro modelo.");
    } catch (error) {
      setMessage(error.message || "Não foi possível abrir a biblioteca.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadLibrary() {
      try {
        const records = await listAssets();
        if (cancelled) return;
        setAssets(records);
        setSelectedId((current) => records.some((item) => item.id === current) ? current : records[0]?.id || "");
        setMessage(records.length ? `${records.length} asset(s) disponíveis na biblioteca.` : "A biblioteca está vazia. Importe seu primeiro modelo.");
      } catch (error) {
        if (!cancelled) setMessage(error.message || "Não foi possível abrir a biblioteca.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    loadLibrary();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => [...new Set(assets.map((asset) => asset.category).filter(Boolean))].sort(), [assets]);
  const filtered = useMemo(() => assets.filter((asset) => {
    const matchesCategory = category === "all" || asset.category === category;
    const searchable = [asset.name, asset.category, asset.format, ...(asset.tags || [])].join(" ").toLowerCase();
    return matchesCategory && searchable.includes(query.trim().toLowerCase());
  }), [assets, category, query]);
  const selected = filtered.find((asset) => asset.id === selectedId) || filtered[0] || null;

  useEffect(() => {
    function resolveModel() {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      if (!selected) {
        setSelectedDocument(null);
        setModelUrl(null);
        return;
      }
      setSelectedDocument(selected);
      if (selected.fileBlob instanceof Blob) {
        const url = URL.createObjectURL(selected.fileBlob);
        objectUrlRef.current = url;
        setModelUrl(url);
      } else {
        setModelUrl(selected.file || null);
      }
    }
    resolveModel();
  }, [selected]);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  async function handleModelImport(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (extension !== "glb") {
      setMessage("Nesta versão, importe arquivos .glb. O suporte a .gltf com dependências externas será adicionado em uma etapa posterior.");
      return;
    }
    try {
      await validateGlbFile(file);
      const asset = createAssetDocument(file);
      await saveAsset(asset, file);
      await refresh(asset.id);
      setMessage(`“${asset.name}” foi importado e salvo neste navegador.`);
    } catch (error) {
      setMessage(error.message || "Falha ao importar o modelo.");
    }
  }

  async function handleCatalogImport(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const count = await importCatalogFile(file);
      await refresh();
      setMessage(`${count} documento(s) importado(s). Arquivos binários precisam ser importados separadamente.`);
    } catch (error) {
      setMessage(error.message || "Não foi possível importar o catálogo.");
    }
  }

  async function handleCatalogExport() {
    try {
      const blob = await exportCatalog(assets);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "atelier-silver-catalog.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Catálogo documental exportado.");
    } catch (error) {
      setMessage(error.message || "Não foi possível exportar o catálogo.");
    }
  }

  async function handleCopyMetadata(asset) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("A cópia não está disponível neste navegador.");
      await navigator.clipboard.writeText(documentPreview(asset));
      setMessage("Metadados copiados para a área de transferência.");
    } catch (error) {
      setMessage(error.message || "Não foi possível copiar os metadados.");
    }
  }

  async function handleDelete(asset) {
    if (!window.confirm(`Excluir “${asset.name}” da biblioteca deste navegador?`)) return;
    try {
      await removeAsset(asset.id);
      await refresh();
      setMessage(`“${asset.name}” foi removido da biblioteca local.`);
    } catch (error) {
      setMessage(error.message || "Não foi possível excluir o asset.");
    }
  }

  async function handleDownload(asset) {
    try {
      const blob = await getAssetFile(asset);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = asset.metadata?.fileName || `${asset.name}.${asset.format}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setMessage(error.message || "Não foi possível baixar o modelo.");
    }
  }

  return (
    <section className="section asset-library">
      <div className="container">
        <span className="eyebrow">ATELIER SILVER / ASSET LIBRARY</span>
        <h1 className="section-title">Biblioteca 3D</h1>
        <p className="section-copy">Um catálogo documental para organizar modelos, metadados, versões e relações. Nesta etapa, os documentos e arquivos importados ficam armazenados localmente no navegador.</p>

        <div className="asset-library__toolbar" aria-label="Ações da biblioteca">
          <button className="button button--solid" type="button" onClick={() => fileInputRef.current?.click()}>Importar modelo GLB</button>
          <button className="button button--secondary" type="button" onClick={handleCatalogExport}>Exportar catálogo JSON</button>
          <button className="button button--secondary" type="button" onClick={() => catalogInputRef.current?.click()}>Importar catálogo JSON</button>
          <input ref={fileInputRef} type="file" accept=".glb,model/gltf-binary" hidden onChange={handleModelImport} />
          <input ref={catalogInputRef} type="file" accept=".json,application/json" hidden onChange={handleCatalogImport} />
        </div>

        <p className="asset-library__message" role="status" aria-live="polite">{busy ? "Carregando biblioteca…" : message}</p>

        <div className="asset-library__filters">
          <label className="asset-library__search">Buscar na biblioteca
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nome, formato, categoria ou tag" />
          </label>
          <label>Categoria
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">Todas as categorias</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>

        <div className="asset-library__workspace">
          <aside className="asset-library__list" aria-label="Assets encontrados">
            <div className="asset-library__list-heading"><strong>Catálogo</strong><span>{filtered.length} / {assets.length}</span></div>
            {filtered.length ? filtered.map((asset) => (
              <button className="asset-library__item" type="button" key={asset.id} aria-pressed={selected?.id === asset.id} onClick={() => setSelectedId(asset.id)}>
                <span className="asset-library__item-icon" aria-hidden="true">◇</span>
                <span><strong>{asset.name}</strong><small>{asset.category} · {String(asset.format).toUpperCase()}</small></span>
              </button>
            )) : <p className="asset-library__empty">Nenhum asset corresponde à busca.</p>}
          </aside>

          <div className="asset-library__details">
            <div className="asset-library__preview-heading">
              <div><span className="eyebrow">VISUALIZADOR</span><h2>{selected?.name || "Selecione um modelo"}</h2></div>
              {selected && <span className="asset-library__format">{String(selected.format).toUpperCase()}{selected.metadata?.size ? ` · ${formatBytes(selected.metadata.size)}` : ""}</span>}
            </div>
            {selected && modelUrl ? (
              <ThreeJSViewer key={selected.id} modelUrl={modelUrl} compact />
            ) : (
              <div className="asset-library__empty asset-library__empty--preview">Importe um arquivo GLB para visualizá-lo aqui.</div>
            )}

            {selectedDocument && (
              <div className="asset-library__metadata">
                <div className="asset-library__metadata-heading"><h3>Documento do asset</h3><span>METADADOS / JSON</span></div>
                <div className="asset-library__asset-actions">
                  {(selectedDocument.fileBlob instanceof Blob || selectedDocument.file) && <button className="button button--secondary" type="button" onClick={() => handleDownload(selectedDocument)}>Baixar modelo</button>}
                  <button className="button button--secondary" type="button" onClick={() => handleCopyMetadata(selectedDocument)}>Copiar metadados</button>
                  {selectedDocument.id !== "cube-test-001" && <button className="button" type="button" onClick={() => handleDelete(selectedDocument)}>Excluir asset local</button>}
                </div>
                <details className="asset-library__document-details">
                  <summary>Consultar documento JSON completo</summary>
                  <pre>{documentPreview(selectedDocument)}</pre>
                </details>
              </div>
            )}
          </div>
        </div>

        <div className="asset-library__footnote">
          <strong>Sobre o armazenamento</strong>
          <p>IndexedDB guarda os documentos e os arquivos binários no dispositivo. O catálogo JSON exporta os metadados, não os arquivos 3D. Esta biblioteca ainda não sincroniza entre dispositivos nem substitui um banco remoto.</p>
        </div>
      </div>
    </section>
  );
}
