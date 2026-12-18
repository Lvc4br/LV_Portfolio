import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";
import LoadingScreen from "./components/ui/LoadingScreen.jsx";
import RouteErrorBoundary from "./components/ui/RouteErrorBoundary.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const AboutPage = lazy(() => import("./pages/About.jsx"));
const ContactPage = lazy(() => import("./pages/Contact.jsx"));
const Work = lazy(() => import("./pages/Work.jsx"));
const Gallery3D = lazy(() => import("./pages/Gallery3D.jsx"));
const AssetLibrary = lazy(() => import("./pages/AssetLibrary.jsx"));
const Programming = lazy(() => import("./pages/Programming.jsx"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const Resume = lazy(() => import("./pages/Resume.jsx"));
const Privacy = lazy(() => import("./pages/Privacy.jsx"));
const Academic = lazy(() => import("./pages/Academic.jsx"));
const TCC = lazy(() => import("./pages/TCC.jsx"));
const Experience = lazy(() => import("./pages/Experience.jsx"));
const InteractiveLab = lazy(() => import("./pages/InteractiveLab.jsx"));
import useProjectCatalog from "./hooks/useProjectCatalog.js";
import "./styles/journey.css";
import { ptBRProjectContent } from "./data/ptBRProjectContent.js";

const SITE_URL = import.meta.env.VITE_SITE_URL || "https://luca-toniolo.vercel.app";
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

function ScrollToTop() {
  const { pathname, state } = useLocation();

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    if (state?.scrollTo) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, state]);

  return null;
}

function RouteMetadata() {
  const { pathname } = useLocation();
  const catalog = useProjectCatalog();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    let title = "Luca Toniolo — 3D × Código";
    let description = "Portfólio de Luca Toniolo: desenvolvimento de sistemas, automação, inteligência artificial, projetos 3D e tecnologia criativa.";
    let indexable = true;

    if (path === "/biblioteca-3d") {
      title = "Biblioteca 3D — Atelier Silver | Luca Toniolo";
      description = "Biblioteca experimental de modelos 3D, catálogo documental e visualização de arquivos GLB no portfólio de Luca Toniolo.";
    } else if (path === "/privacidade") {
      title = "Aviso de privacidade — Luca Toniolo";
      description = "Informações sobre os dados tratados pelo portfólio de Luca Toniolo, formulário de contato e métricas de navegação.";
    } else if (path === "/academic") {
      title = "Formação e projetos acadêmicos — Luca Toniolo";
      description = "Projetos e experiências do curso Técnico em Desenvolvimento de Sistemas na ETEC de Itaquera.";
    } else if (path === "/academic/tcc") {
      title = "TCC — Luca Toniolo";
      description = "Acompanhamento transparente da etapa preparatória do Trabalho de Conclusão de Curso.";
    } else if (path === "/experience") {
      title = "Experiência profissional — Luca Toniolo";
      description = "Trajetória profissional e experiência como Jovem Aprendiz em Desenvolvimento de Sistemas.";
    } else if (path === "/lab") {
      title = "Laboratório interativo — Luca Toniolo";
      description = "Laboratório de materiais 3D com propriedades físicas interativas renderizadas em Three.js.";
    } else if (path === "/curriculo") {
      title = "Currículo — Luca Toniolo";
      description = "Currículo profissional de Luca Toniolo: desenvolvimento de sistemas, Python, inteligência artificial e produção 3D.";
    } else if (path === "/about") {
      title = "Sobre Luca Toniolo — LV Digital Works";
      description = "Conheça o trabalho de Luca Toniolo entre computação gráfica 3D, criação visual, Technical Art e desenvolvimento de software.";
    } else if (path === "/contact") {
      title = "Contato — LV Digital Works";
      description = "Canais profissionais e perfis públicos de Luca Toniolo para oportunidades, projetos e colaborações.";
    } else if (path === "/work") {
      title = "Projetos selecionados — Luca Toniolo";
      description = "Conheça projetos selecionados de software, visualização 3D, front-end e tecnologia criativa de Luca Toniolo.";
    } else if (path === "/work/3d") {
      title = "3D e visualização — Luca Toniolo";
      description = "Uma coleção de projetos de modelagem 3D, visualização de produtos, iluminação e arte digital de Luca Toniolo.";
    } else if (path === "/work/code") {
      title = "Desenvolvimento e UX — Luca Toniolo";
      description = "Projetos de desenvolvimento front-end, exercícios de programação, protótipos interativos e UX de Luca Toniolo.";
    } else {
      const projectMatch = path.match(/^\/work\/(3d|code)\/([^/]+)$/);
      if (projectMatch) {
        const [, area, id] = projectMatch;
        const project = catalog.find((item) => item.id === decodeURIComponent(id));
        if (project && project.area === area) {
          const localizedProject = { ...project, ...ptBRProjectContent[project.id], title: project.apiTitle || ptBRProjectContent[project.id]?.title || project.title, description: project.apiDescription || ptBRProjectContent[project.id]?.description || project.description };
          title = `${localizedProject.title ?? project.title} — Luca Toniolo`;
          description = localizedProject.description ?? project.description;
        } else {
          title = "Projeto não encontrado — Luca Toniolo";
          description = "O projeto solicitado não foi encontrado no portfólio de Luca Toniolo.";
          indexable = false;
        }
      } else if (path !== "/") {
        title = "Página não encontrada — Luca Toniolo";
        description = "A página solicitada não foi encontrada no portfólio de Luca Toniolo.";
        indexable = false;
      }
    }

    const canonical = `${SITE_URL}${BASE_PATH}${path === "/" ? "/" : path}`;
    const updates = [
      ["title", null, title],
      ["name", "description", description],
      ["name", "robots", indexable ? "index, follow, max-image-preview:large" : "noindex, follow"],
      ["property", "og:title", title],
      ["property", "og:description", description],
      ["property", "og:url", canonical],
      ["name", "twitter:title", title],
      ["name", "twitter:description", description],
      ["link", "canonical", canonical],
    ];
    const previous = [];

    for (const [kind, key, value] of updates) {
      const element = kind === "title"
        ? document.querySelector("title") || document.head.appendChild(document.createElement("title"))
        : kind === "link"
          ? document.querySelector('link[rel="canonical"]') || Object.assign(document.createElement("link"), { rel: "canonical" })
          : document.querySelector(`meta[${key.startsWith("og:") ? "property" : "name"}="${key}"]`) ||
            (() => {
              const meta = document.createElement("meta");
              meta.setAttribute(key.startsWith("og:") ? "property" : "name", key);
              return meta;
            })();
      const existed = element.isConnected;
      const oldValue = kind === "title" ? element.textContent : kind === "link" ? element.getAttribute("href") : element.getAttribute("content");
      previous.push({ element, kind, existed, oldValue });
      if (!existed) document.head.appendChild(element);
      if (kind === "title") element.textContent = value;
      else if (kind === "link") element.setAttribute("href", value);
      else element.setAttribute("content", value);
    }

    return () => {
      for (const item of previous) {
        if (!item.existed) item.element.remove();
        else if (item.kind === "title") item.element.textContent = item.oldValue ?? "";
        else item.element.setAttribute(item.kind === "link" ? "href" : "content", item.oldValue ?? "");
      }
    };
  }, [pathname, catalog]);

  return null;
}

export default function App() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  const finishLoading = useCallback(() => setLoading(false), []);

  useEffect(() => {
    document.body.classList.toggle("is-loading", loading);
    return () => document.body.classList.remove("is-loading");
  }, [loading]);

  return (
    <>
      <ScrollToTop />
      <RouteMetadata />
      {loading && <LoadingScreen onComplete={finishLoading} />}
      <a className="skip-link" href="#main-content" >Pular para o conteúdo principal</a>
      <Navbar />
      <main id="main-content" tabIndex="-1">
        <RouteErrorBoundary key={location.pathname}>
        <Suspense fallback={<div className="container section" role="status" aria-live="polite">Carregando página…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/curriculo" element={<Resume />} />
          <Route path="/academic" element={<Academic />} />
          <Route path="/academic/tcc" element={<TCC />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/lab" element={<InteractiveLab />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/3d" element={<Gallery3D />} />
          <Route path="/biblioteca-3d" element={<AssetLibrary />} />
          <Route path="/work/3d/:id" element={<ProjectDetail area="3d" />} />
          <Route path="/work/code" element={<Programming />} />
          <Route path="/work/code/:id" element={<ProjectDetail area="code" />} />
          <Route path="/work/ux-ui" element={<Navigate to="/work/code" replace />} />
          <Route
            path="/work/ux-ui/:id"
            element={<Navigate to="/work/code/pizzeria-site" replace />}
          />
          <Route path="/3d" element={<Navigate to="/work/3d" replace />} />
          <Route path="/programacao" element={<Navigate to="/work/code" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        </RouteErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
