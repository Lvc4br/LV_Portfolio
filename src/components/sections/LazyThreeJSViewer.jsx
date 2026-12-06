import { lazy, Suspense, useEffect, useRef, useState } from "react";

const ThreeJSViewer = lazy(() => import("./ThreeJSViewer.jsx"));
const VIEWER_ROOT_MARGIN = "600px 0px";

export default function LazyThreeJSViewer(props) {
  const placeholder = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const target = placeholder.current;
    if (!target || shouldLoad) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      let cancelled = false;
      queueMicrotask(() => {
        if (!cancelled) setShouldLoad(true);
      });
      return () => { cancelled = true; };
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: VIEWER_ROOT_MARGIN, threshold: 0 });

    observer.observe(target);
    return () => observer.disconnect();
  }, [shouldLoad]);

  if (shouldLoad) {
    return (
      <Suspense fallback={
        <section className="threejs-viewer-lazy section" aria-busy="true" aria-label="Visualização 3D">
          <div className="container">
            <p className="eyebrow">3D INTERATIVO / THREE.JS</p>
            <p role="status">Preparando o visualizador 3D…</p>
          </div>
        </section>
      }>
        <ThreeJSViewer {...props} />
      </Suspense>
    );
  }

  return (
    <section
      className="threejs-viewer-lazy section"
      ref={placeholder}
      aria-label="Visualização 3D"
      aria-busy="true"
    >
      <div className="container">
        <header className="section-head">
          <span className="eyebrow">3D INTERATIVO / THREE.JS</span>
          <div>
            <h2 className="section-title">Explore o modelo.</h2>
            <p className="section-copy">A visualização interativa será preparada quando esta seção estiver próxima da tela.</p>
          </div>
        </header>
        <p className="threejs-viewer-lazy__status" role="status">Visualizador 3D sob demanda</p>
      </div>
    </section>
  );
}
