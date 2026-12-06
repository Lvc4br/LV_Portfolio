import { useCallback, useRef, useState } from "react";
import LazyThreeJSViewer from "./LazyThreeJSViewer.jsx";
import { createMotionMedia, gsap, ScrollTrigger, useGSAP } from "../../lib/motion.js";

export default function CodeToRealityStory({ modelUrl }) {
  const sectionRef = useRef(null);
  const engineRef = useRef(null);
  const [engineReady, setEngineReady] = useState(false);

  const handleReady = useCallback((engine) => {
    engineRef.current = engine;
    setEngineReady(true);
  }, []);

  useGSAP(() => {
    const engine = engineRef.current;
    const section = sectionRef.current;
    if (!engine || !section) return undefined;

    const controls = engine.controls;
    const initialCamera = engine.camera.position.clone();
    const initialRotation = engine.root.rotation.clone();

    const media = createMotionMedia(section, {
      motion: ({ conditions }) => {
        if (!conditions.desktop) return;
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=1400",
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => { controls.enabled = false; },
            onEnterBack: () => { controls.enabled = false; },
            onLeave: () => { controls.enabled = true; },
            onLeaveBack: () => { controls.enabled = true; },
          },
          onUpdate: () => engine.render(),
        });

        timeline
          .to(engine.root.rotation, { y: Math.PI * 2, duration: 1, ease: "none" }, 0)
          .to(engine.camera.position, {
            x: initialCamera.x * 0.62,
            y: initialCamera.y * 1.18,
            z: initialCamera.z * 0.72,
            duration: 1,
            ease: "none",
          }, 0);
      },
    });

    ScrollTrigger.refresh();

    return () => {
      controls.enabled = true;
      engine.root.rotation.copy(initialRotation);
      engine.camera.position.copy(initialCamera);
      controls.update();
      engine.render();
      media.revert();
      ScrollTrigger.refresh();
    };
  }, { scope: sectionRef, dependencies: [engineReady], revertOnUpdate: true });

  return (
    <section className="code-reality-story section" ref={sectionRef} aria-labelledby="code-reality-title">
      <div className="container">
        <header className="section-head code-reality-story__intro">
          <span className="eyebrow">PROCESSO / VISUALIZAÇÃO 3D</span>
          <div>
            <h2 className="section-title" id="code-reality-title">Do Código à Realidade.</h2>
            <p className="section-copy">Um modelo nasce de dados, geometria e decisões técnicas. Explore a peça enquanto a câmera revela sua construção.</p>
          </div>
        </header>
        <div className="code-reality-story__chapters" aria-label="Etapas da experiência">
          <p><span>01 / ESTRUTURA</span> Geometria e proporção</p>
          <p><span>02 / MATÉRIA</span> Forma, luz e superfície</p>
          <p><span>03 / INTERAÇÃO</span> Código em movimento</p>
        </div>
        <LazyThreeJSViewer modelUrl={modelUrl} onReady={handleReady} />
        <p className="code-reality-story__hint">No desktop, role para acompanhar a transformação. Fora da sequência, os controles do modelo continuam disponíveis.</p>
      </div>
    </section>
  );
}
