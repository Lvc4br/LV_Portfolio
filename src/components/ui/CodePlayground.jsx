import { useMemo, useState } from "react";

const starterCode = `<main class="demo">
  <span class="eyebrow">INTERACTIVE STUDY / 001</span>
  <h1>Ideas become<br><em>experiences.</em></h1>
  <p>Edit this HTML and run it in an isolated preview.</p>
  <a href="#" onclick="this.textContent='Interaction works ✓'; return false">Test interaction ↗</a>
</main>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; background: #111; color: #f4f0eb;
         font: 16px/1.5 system-ui, sans-serif; }
  .eyebrow { color: #ef4351; font: 11px monospace; letter-spacing: .14em; }
  h1 { margin: 36px 0 14px; font-size: clamp(36px, 8vw, 68px); line-height: .98; }
  em { color: #ef4351; font-style: normal; }
  p { color: #aaa; }
  a { display: inline-block; margin-top: 18px; color: white; }
</style>`;

export default function CodePlayground() {
  const [source, setSource] = useState(starterCode);
  const [preview, setPreview] = useState(starterCode);
  const [revision, setRevision] = useState(0);
  const documentSource = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${preview}</body></html>`,
    [preview, revision]
  );

  return (
    <section className="playground" aria-labelledby="playground-title">
      <div className="playground__heading">
        <div>
          <span className="eyebrow">LIVE CODE / SANDBOX</span>
          <h2 id="playground-title">A small space to experiment.</h2>
          <p>Edit the markup, run it, and see the result. The preview runs in a sandboxed frame, separate from this site.</p>
        </div>
        <button className="button button--solid" type="button" onClick={() => { setPreview(source); setRevision((n) => n + 1); }}>
          Run preview ↗
        </button>
      </div>
      <div className="playground__workspace">
        <label className="playground__editor">
          <span>HTML / CSS</span>
          <textarea spellCheck="false" value={source} onChange={(event) => setSource(event.target.value)} aria-label="Editable HTML and CSS code" />
        </label>
        <div className="playground__output">
          <div className="playground__bar"><span>LIVE PREVIEW</span><span>ISOLATED FRAME</span></div>
          <iframe key={revision} title="Sandboxed code preview" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={documentSource} />
        </div>
      </div>
      <p className="playground__note">This is a client-side learning sandbox. Do not paste secrets or sensitive data into the editor.</p>
    </section>
  );
}
