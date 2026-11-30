import { useEffect, useMemo, useRef, useState } from "react";
import ThreeJSViewer from "../components/sections/ThreeJSViewer.jsx";
import { createAssetDocument, exportCatalog, getAssetFile, importCatalogFile, listAssets, removeAsset, saveAsset, validateGlbFile } from "../lib/assetLibrary.js";
import "../styles/asset-library.css";

const sizeLabel = (n = 0) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(1) + " MB";
const toJSON = (asset) => { const data = { ...asset }; delete data.fileBlob; return JSON.stringify(data, null, 2); };

export default function AssetLibrary() {
  const [assets, setAssets] = useState([]), [selectedId, setSelectedId] = useState("cube-test-001");
  const [query, setQuery] = useState(""), [category, setCategory] = useState("all");
  const [busy, setBusy] = useState(true), [message, setMessage] = useState("Carregando catálogo…"), [modelUrl, setModelUrl] = useState(null);
  const fileRef = useRef(null), jsonRef = useRef(null), objectUrl = useRef(null), initialSelectedId = useRef(selectedId);

  function resolveModel(asset) {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    if (!asset || asset.id === "cube-test-001") { setModelUrl(null); return; }
    if (asset.fileBlob instanceof Blob) { objectUrl.current = URL.createObjectURL(asset.fileBlob); setModelUrl(objectUrl.current); }
    else setModelUrl(asset.file || null);
  }
  async function refresh(preferred) {
    try {
      const records = await listAssets(); setAssets(records);
      const chosen = records.find((item) => item.id === (preferred || selectedId)) || records.find((item) => item.source === "backend") || records[0] || null;
      setSelectedId(chosen?.id || ""); resolveModel(chosen);
      setMessage(records.length + " asset(s) disponíveis no catálogo remoto e local.");
    } catch (error) { setMessage(error.message || "Não foi possível abrir a biblioteca."); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    let live = true;
    listAssets().then((records) => {
      if (!live) return;
      setAssets(records);
      const chosen = records.find((item) => item.id === initialSelectedId.current) || records.find((item) => item.source === "backend") || records[0] || null;
      setSelectedId(chosen?.id || ""); resolveModel(chosen);
      setMessage(records.length + " asset(s) disponíveis no catálogo remoto e local.");
    }).catch((error) => { if (live) setMessage(error.message || "Não foi possível abrir a biblioteca."); })
      .finally(() => { if (live) setBusy(false); });
    return () => { live = false; if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); };
  }, []);

  const categories = useMemo(() => [...new Set(assets.map((a) => a.category).filter(Boolean))].sort(), [assets]);
  const filtered = useMemo(() => assets.filter((a) => (category === "all" || a.category === category) && [a.name, a.category, a.format, ...(a.tags || [])].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [assets, category, query]);
  const selected = assets.find((a) => a.id === selectedId) || null;

  async function importModel(event) {
    const file = event.target.files?.[0]; event.target.value = ""; if (!file) return;
    try { await validateGlbFile(file); const asset = createAssetDocument(file); await saveAsset(asset, file); await refresh(asset.id); setMessage("Modelo importado e salvo neste navegador."); }
    catch (error) { setMessage(error.message || "Falha ao importar GLB."); }
  }
  async function importJSON(event) {
    const file = event.target.files?.[0]; event.target.value = ""; if (!file) return;
    try { const count = await importCatalogFile(file); await refresh(); setMessage(count + " documento(s) importado(s). Os arquivos binários devem ser importados separadamente."); }
    catch (error) { setMessage(error.message || "Falha ao importar catálogo."); }
  }
  async function exportJSON() {
    try { const blob = await exportCatalog(assets), url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = "atelier-silver-catalog.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setMessage("Catálogo JSON exportado."); }
    catch (error) { setMessage(error.message || "Falha ao exportar catálogo."); }
  }
  async function download() {
    try { const blob = await getAssetFile(selected), url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = selected.metadata?.fileName || selected.name + ".glb"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    catch (error) { setMessage(error.message || "Não foi possível baixar o modelo."); }
  }
  async function copyJSON() {
    try { await navigator.clipboard.writeText(toJSON(selected)); setMessage("Metadados copiados."); }
    catch { setMessage("A cópia não está disponível neste navegador."); }
  }
  async function remove() {
    if (!selected || selected.id === "cube-test-001" || !window.confirm("Excluir " + selected.name + " da biblioteca local?")) return;
    try { await removeAsset(selected.id); await refresh(); setMessage("Asset removido."); }
    catch (error) { setMessage(error.message || "Falha ao excluir asset."); }
  }

  return <main className="asset-library section"><div className="container">
    <header className="asset-library__intro"><span className="eyebrow">ATELIER SILVER / DIGITAL ASSET WORKSPACE</span><h1 className="section-title">Biblioteca 3D</h1><p className="section-copy">Um espaço para visualizar, inspecionar e organizar modelos tridimensionais. Importe arquivos GLB, explore a geometria e mantenha os metadados junto de cada asset.</p></header>
    <div className="asset-library__topbar"><div><span className="eyebrow">ASSET MANAGER</span><strong>{assets.length.toString().padStart(2, "0")} <small>MODELOS</small></strong></div><div className="asset-library__toolbar"><button className="button button--solid" onClick={() => fileRef.current?.click()}>Importar GLB</button><button className="button button--secondary" onClick={exportJSON}>Exportar JSON</button><button className="button button--secondary" onClick={() => jsonRef.current?.click()}>Importar JSON</button><input ref={fileRef} type="file" accept=".glb,model/gltf-binary" hidden onChange={importModel} /><input ref={jsonRef} type="file" accept=".json,application/json" hidden onChange={importJSON} /></div></div>
    <p className="asset-library__message" role="status" aria-live="polite">{busy ? "Sincronizando biblioteca local…" : message}</p>
    <div className="asset-library__workspace">
      <aside className="asset-library__sidebar"><div className="asset-library__sidebar-title"><span className="eyebrow">01 / CATÁLOGO</span><strong>{filtered.length} resultados</strong></div>
        <label className="asset-library__search"><span>BUSCAR ASSETS</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nome, tag ou formato…" /></label>
        <label className="asset-library__category"><span>CATEGORIA</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">Todas</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <div className="asset-library__items">{filtered.length ? filtered.map((asset) => <button key={asset.id} className="asset-library__item" aria-pressed={selected?.id === asset.id} onClick={() => { setSelectedId(asset.id); resolveModel(asset); }}><span className="asset-library__item-thumb">3D</span><span className="asset-library__item-copy"><strong>{asset.name}</strong><small>{asset.category || "Sem categoria"} · {String(asset.format).toUpperCase()}</small></span><span className="asset-library__item-arrow">↗</span></button>) : <p className="asset-library__empty">Nenhum modelo encontrado.</p>}</div>
        <p className="asset-library__storage-note">CATÁLOGO HÍBRIDO<br />API pública + IndexedDB local</p>
      </aside>
      <section className="asset-library__viewer-panel"><div className="asset-library__viewer-header"><div><span className="eyebrow">02 / VIEWPORT</span><h2>{selected?.name || "Selecione um modelo"}</h2></div>{selected && <span className="asset-library__format">{String(selected.format).toUpperCase()} {selected.metadata?.size ? "· " + sizeLabel(selected.metadata.size) : "· PROCEDURAL"}</span>}</div>
        {selected ? <ThreeJSViewer key={selected.id} modelUrl={modelUrl} compact /> : <div className="asset-library__empty asset-library__empty--preview">Selecione um asset ou importe um modelo GLB.</div>}
        {selected && <div className="asset-library__asset-footer"><div><span className="eyebrow">ASSET / {selected.version || "1.0.0"}</span><strong>{selected.name}</strong><small>{selected.metadata?.fileName || "Geometria procedural de demonstração"}</small></div><div className="asset-library__asset-actions">{(selected.fileBlob instanceof Blob || selected.file) && selected.id !== "cube-test-001" && <button className="button button--secondary" onClick={download}>Baixar GLB</button>}<button className="button button--secondary" onClick={copyJSON}>Copiar JSON</button>{selected.id !== "cube-test-001" && selected.source !== "backend" && <button className="button" onClick={remove}>Excluir</button>}</div></div>}
        {selected && <details className="asset-library__document-details"><summary>Documento e metadados <span>JSON / INSPEÇÃO</span></summary><pre>{toJSON(selected)}</pre></details>}
      </section>
    </div>
    <footer className="asset-library__footnote"><strong>Sobre a biblioteca</strong><p>Modelos publicados podem ser carregados pela API pública quando VITE_API_BASE_URL estiver configurada. Arquivos importados nesta sessão continuam armazenados localmente no IndexedDB deste navegador; exportar JSON preserva metadados, mas não incorpora os arquivos binários. O envio e a sincronização de uploads ainda dependem do backend administrativo e do armazenamento OCI.</p></footer>
  </div></main>;
}