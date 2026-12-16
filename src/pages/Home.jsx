import Hero from "../components/sections/Hero.jsx";
import CodeToRealityStory from "../components/sections/CodeToRealityStory.jsx";
import showcaseModelUrl from "../../assets/cubo.glb?url";
import Highlights from "../components/sections/Highlights.jsx";
import ThreeDTeaser from "../components/sections/ThreeDTeaser.jsx";
import LazyThreeJSViewer from "../components/sections/LazyThreeJSViewer.jsx";
import CodeTeaser from "../components/sections/CodeTeaser.jsx";
import Skills from "../components/sections/Skills.jsx";
import About from "../components/sections/About.jsx";
import Contact from "../components/sections/Contact.jsx";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SHOWCASE_MODEL_URL = showcaseModelUrl;
const INTERACTIVE_MODEL_URL = `${import.meta.env.BASE_URL}models/inbox/gameboy.glb`;

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    const id = location.state?.scrollTo;
    if (!id) return undefined;
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState({}, document.title, window.location.pathname);
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [location.state]);

  return (
    <>
      <Hero />
      <Highlights />
      <ThreeDTeaser />
      <LazyThreeJSViewer modelUrl={INTERACTIVE_MODEL_URL} modelTitle="Playdate Console" />
      <CodeToRealityStory modelUrl={SHOWCASE_MODEL_URL} />
      <CodeTeaser />
      <Skills />
      <About />
      <Contact />
    </>
  );
}
