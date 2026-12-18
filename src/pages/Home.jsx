import Hero from "../components/sections/Hero.jsx";
import CodeToRealityStory from "../components/sections/CodeToRealityStory.jsx";
import Highlights from "../components/sections/Highlights.jsx";
import ThreeDTeaser from "../components/sections/ThreeDTeaser.jsx";
import LazyThreeJSViewer from "../components/sections/LazyThreeJSViewer.jsx";
import CodeTeaser from "../components/sections/CodeTeaser.jsx";
import Skills from "../components/sections/Skills.jsx";
import About from "../components/sections/About.jsx";
import Contact from "../components/sections/Contact.jsx";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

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
      <LazyThreeJSViewer modelTitle="Cubo de teste · modelo provisório" />
      <CodeToRealityStory />
      <CodeTeaser />
      <Skills />
      <About />
      <Contact />
    </>
  );
}
