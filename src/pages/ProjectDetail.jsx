import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useProjectCatalogState } from "../hooks/useProjectCatalog.js";
import { planetarySceneBreakdown } from "../data/planetaryBreakdown.js";
import { laserStudyBreakdown } from "../data/laserStudyBreakdown.js";
import { atemMiniProBreakdown } from "../data/atemMiniProBreakdown.js";
import { ptBRProjectContent } from "../data/ptBRProjectContent.js";
import tracker from "../lib/analytics.js";
import ProjectArchitecture from "../components/ui/ProjectArchitecture.jsx";
import { hasProjectArchitecture } from "../data/projectArchitecture.js";
import { fetchPublishedProjectMedia } from "../lib/portfolioApi.js";
import "../styles/pages/project-detail-media.css";
import ThreeJSViewer from "../components/sections/ThreeJSViewer.jsx";

const galleryKindLabels = {
  render: "Render 3D",
  reference: "Referência histórica",
  concept: "Painel conceitual",
  material: "Estudo de material",
  wireframe: "Estudo de malha",
  screenshot: "Captura de tela",
  interface: "Design de interface",
};

function ProjectGallery({ title, images, imageLabel }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedImages, setFailedImages] = useState(() => new Set());
  const touchStartX = useRef(0);
  const selectedImage = images[selectedIndex];

  function showImage(offset) {
    setSelectedIndex((index) => (index + offset + images.length) % images.length);
  }

  return (
    <section
      className="project-detail__gallery"
      aria-label={`Galeria de imagens de ${title}`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") { event.preventDefault(); showImage(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); showImage(1); }
      }}
      tabIndex={images.length > 1 ? 0 : undefined}
    >
      <figure
        className="project-detail__image"
        onTouchStart={(event) => { touchStartX.current = event.changedTouches[0].clientX; }}
        onTouchEnd={(event) => {
          const delta = event.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(delta) > 45) showImage(delta > 0 ? -1 : 1);
        }}
      >
        {failedImages.has(selectedImage.src) ? (
          <div className="project-detail__image-fallback" role="img" aria-label={`Imagem indisponível: ${selectedImage.alt}`}>
            <span className="eyebrow">ARQUIVO INDISPONÍVEL</span>
            <strong>Não foi possível carregar esta imagem.</strong>
            <span>O registro continua listado na galeria.</span>
          </div>
        ) : (
          <img
            src={selectedImage.src}
            alt={selectedImage.alt}
            decoding="async"
            loading={selectedIndex === 0 ? "eager" : "lazy"}
            fetchPriority={selectedIndex === 0 ? "high" : "auto"}
            onError={() => setFailedImages((current) => new Set(current).add(selectedImage.src))}
          />
        )}
        {images.length > 1 && (
          <div className="project-detail__gallery-controls">
            <button type="button" onClick={() => showImage(-1)} aria-label="Imagem anterior">
              ←
            </button>
            <span aria-live="polite">{selectedIndex + 1} / {images.length}</span>
            <button type="button" onClick={() => showImage(1)} aria-label="Próxima imagem">
              →
            </button>
          </div>
        )}
        <figcaption>
          {(galleryKindLabels[selectedImage.kind] || imageLabel) && (
            <span className="project-detail__image-label">
              {galleryKindLabels[selectedImage.kind] || imageLabel}
            </span>
          )}
          <span>{selectedImage.alt}</span>
        </figcaption>
      </figure>

      {images.length > 1 && (
        <div className="project-detail__thumbnails" aria-label="Escolher uma imagem">
          {images.map((image, index) => (
            <button
              key={`${title}-${image.alt}`}
              className={index === selectedIndex ? "is-active" : ""}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Mostrar imagem ${index + 1}: ${image.alt}`}
              aria-pressed={index === selectedIndex}
            >
              <img src={image.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function resolveProjectAsset(value) {
  if (typeof value !== "string" || !value) return "";
  if (/^https:\/\//i.test(value)) return value;
  const basePath = import.meta.env.BASE_URL;
  if (value.startsWith(basePath)) return value;
  return `${basePath}${value.replace(/^\/+/, "")}`;
}

function ProjectVideo({ title, video, poster }) {
  return (
    <section id="project-video" className="project-detail__video" aria-label={`Vídeo de ${title}`}>
      <h2 className="eyebrow">{video.title}</h2>
      <video
        controls
        playsInline
        muted
        preload="metadata"
        poster={resolveProjectAsset(poster)}
        aria-label={video.title}
      >
        <source
          src={resolveProjectAsset(video.src)}
          type={video.contentType || "video/mp4"}
        />
        Seu navegador não oferece suporte a vídeo HTML.
      </video>
    </section>
  );
}

export default function ProjectDetail({ area }) {
  const { id } = useParams();
  const { catalog, loading: catalogLoading } = useProjectCatalogState();
  const projectData = catalog.find((item) => item.id === id);
  const [mediaState, setMediaState] = useState({ slug: null, items: [] });
  const publishedMedia = mediaState.slug === projectData?.id ? mediaState.items : [];

  useEffect(() => {
    if (!projectData?.id) return undefined;
    let active = true;
    const slug = projectData.id;
    fetchPublishedProjectMedia(slug)
      .then((items) => { if (active) setMediaState({ slug, items }); })
      .catch(() => { if (active) setMediaState({ slug, items: [] }); });
    return () => { active = false; };
  }, [projectData?.id]);
  const localizedContent = projectData ? ptBRProjectContent[projectData.id] : null;
  const project = projectData ? {
    ...projectData,
    ...localizedContent,
    title: projectData.apiTitle || localizedContent?.title || projectData.title,
    description: projectData.apiDescription || localizedContent?.description || projectData.description,
    category: projectData.apiCategory || projectData.category,
    image: projectData.apiImage || projectData.image,
    modelUrl: projectData.modelUrl ? resolveProjectAsset(projectData.modelUrl) : projectData.modelUrl,
    imageAlt: projectData.apiImage ? (projectData.imageAlt || `Imagem publicada do projeto ${projectData.apiTitle || projectData.title}`) : (localizedContent?.imageAlt || projectData.imageAlt),
    gallery: projectData.gallery?.map((image, index) => ({ ...image, src: resolveProjectAsset(image.src), ...localizedContent?.gallery?.[index] })) ?? projectData.gallery,
    video: projectData.video ? { ...projectData.video, ...localizedContent?.video } : projectData.video,
    codeSample: projectData.codeSample ? { ...projectData.codeSample, ...localizedContent?.codeSample } : projectData.codeSample,
  } : null;
  const projectId = project?.area === area ? project.id : null;
  const primaryVideoAsset = publishedMedia.find((item) => item.mediaType === "video" && item.role === "primary");
  const primaryModelAsset = publishedMedia.find((item) => item.mediaType === "model3d" && item.role === "primary");
  const displayVideo = primaryVideoAsset
    ? { src: primaryVideoAsset.url, title: primaryVideoAsset.title || "Vídeo principal", contentType: primaryVideoAsset.contentType }
    : project?.video || null;
  const displayModelUrl = primaryModelAsset?.url || project?.modelUrl || null;
  const extraVideos = publishedMedia.filter((item) => item.mediaType === "video" && item.role !== "primary");
  const projectDownloads = publishedMedia.filter((item) => ["document", "archive"].includes(item.mediaType));
  const extraModels = publishedMedia.filter((item) => item.mediaType === "model3d" && item.role !== "primary");
  const technicalBreakdown = {
    "planetary-scene": planetarySceneBreakdown,
    "laser-study": laserStudyBreakdown,
    "atem-mini-pro": atemMiniProBreakdown,
  }[project?.id] ?? null;
  const lastTrackedProjectId = useRef(null);

  useEffect(() => {
    if (!projectId) {
      lastTrackedProjectId.current = null;
      return;
    }

    if (lastTrackedProjectId.current !== projectId) {
      tracker.track("project_open");
      lastTrackedProjectId.current = projectId;
    }
  }, [projectId]);

  if (!projectId) {
    if (catalogLoading) {
      return <div className="container section" role="status" aria-live="polite">Carregando projeto publicado…</div>;
    }
    const routeByArea = {
      "3d": "/work/3d",
      code: "/work/code",
    };
    return <Navigate to={routeByArea[area] ?? "/work"} replace />;
  }

  const route = `/work/${area}`;
  const areaLabel = area === "3d" ? "3D" : "programação";
  const relatedProjects = catalog.filter(
    (item) => item.area === area && item.id !== project.id
  );
  const galleryImages = project.gallery?.length
    ? project.gallery
    : project.image
      ? [{ src: resolveProjectAsset(project.image), alt: project.imageAlt }]
      : [];
  const sectionNavigation = [
    project.prototypeFile && { id: "project-prototype", label: "Protótipo" },
    project.area === "3d" && { id: "project-model", label: "Visualização 3D" },
    (displayVideo || extraVideos.length > 0) && { id: "project-video", label: "Vídeo" },
    (projectDownloads.length > 0 || extraModels.length > 0) && { id: "project-downloads", label: "Materiais" },
    galleryImages.length > 0 && { id: "project-gallery", label: "Galeria" },
    hasProjectArchitecture(project.id) && project.portfolioOrigin !== "professional-confidential" && { id: "project-architecture", label: "Arquitetura" },
    project.caseStudy && { id: "project-story", label: "Processo" },
    technicalBreakdown && { id: "project-breakdown", label: "Leitura técnica" },
    project.codeSample && { id: "project-code", label: "Código" },
    { id: "project-facts", label: "Detalhes" },
  ].filter(Boolean);

  return (
    <>
      <section className="section project-detail">
        <div className="container">
          <Link className="project-detail__back" to={route}>
            ← Todos os projetos de {areaLabel}
          </Link>
          <header className="project-detail__header">
            <div className="project-detail__title-block">
              <p className="eyebrow"><span>{project.number} /</span> {({ "3D": "3D", Code: "Programação", "Web / UX/UI": "Web / UX/UI", "Java / Console": "Java / Console" }[project.category] ?? project.category)} <span aria-hidden="true">·</span> {({ Complete: "Concluído", "In progress": "Em andamento", Planned: "Planejado", Archive: "Arquivo", Unspecified: "Etapa não informada" }[project.status] ?? project.status)}</p>
              <h1 className="section-title">{project.title}</h1>
            </div>
            <p className="project-detail__summary">{project.description}</p>
          </header>

          <nav className="project-detail__section-nav" aria-label="Navegação do estudo de caso">
            <span className="project-detail__section-nav-label">NESTA PÁGINA</span>
            <div>
              {sectionNavigation.map((item) => (
                <a key={item.id} href={`#${item.id}`}>{item.label}</a>
              ))}
            </div>
          </nav>

          {project.galleryNotice && (
            <p className="project-detail__notice">{project.galleryNotice}</p>
          )}

          {(project.prototypeFile || project.demoUrl || project.repositoryUrl || project.repositoryLinks?.length) && (
            <div className="project-detail__actions">
              {project.prototypeFile && (
                <a
                  className="button button--solid"
                  href={resolveProjectAsset(project.prototypeFile)}
                  onClick={() => tracker.track("prototype_open")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ver wireframes interativos ↗
                </a>
              )}
              {project.demoUrl && (
                <a
                  className="button button--solid"
                  href={project.demoUrl}
                  onClick={() => tracker.track("demo_open")}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.demoLabel ?? "Abrir demonstração online ↗"}
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  className="button"
                  href={project.repositoryUrl}
                  onClick={() => tracker.track("source_click")}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.repositoryLabel ?? "Ver código-fonte e créditos da equipe"} ↗
                </a>
              )}
              {project.repositoryLinks?.map((repository) => (
                <a
                  className="button"
                  key={repository.url}
                  href={repository.url}
                  onClick={() => tracker.track("source_click")}
                  target="_blank"
                  rel="noreferrer"
                >
                  {repository.label} · {repository.status} ↗
                </a>
              ))}
            </div>
          )}

          {project.sourceNotice && (
            <p className="project-detail__notice" role="note">{project.sourceNotice}</p>
          )}

          {project.prototypeFile && (
            <section id="project-prototype" className="project-detail__interactive" aria-label="Protótipo interativo do projeto">
              <div className="project-detail__interactive-heading">
                <div>
                  <span className="eyebrow">Protótipo interativo</span>
                  <h2>Explore a experiência.</h2>
                </div>
                <span>PROTÓTIPO ISOLADO</span>
              </div>
              <iframe
                title={`Protótipo interativo de ${project.title}`}
                src={resolveProjectAsset(project.prototypeFile)}
                loading="lazy"
                sandbox="allow-scripts"
                referrerPolicy="no-referrer"
              />
              <p className="project-detail__interactive-note">
                Este é um protótipo interativo. Ele é executado em um quadro isolado e não se conecta a um sistema real de pedidos ou banco de dados.
              </p>
            </section>
          )}

          {project.area === "3d" && project.id === "handheld-console" && !project.modelUrl && (
            <section id="project-model" className="project-detail__model" aria-label="Visualizador 3D de teste do Playdate">
              <div className="project-detail__model-heading">
                <span className="eyebrow">3D interativo / Three.js</span>
                <span>OBJETO PROCEDURAL · TESTE</span>
              </div>
              <ThreeJSViewer modelTitle="Cubo de teste — substituto temporário" compact />
              <p className="project-detail__model-note">O GLB anterior foi removido por corrupção. Este cubo procedural serve apenas para testar órbita, zoom, iluminação e controles do visualizador; não representa o console. Ele será substituído quando o novo modelo for exportado e validado.</p>
            </section>
          )}

          {project.area === "3d" && !project.modelUrl && project.id !== "handheld-console" && (
            <section id="project-model" className="project-detail__model" aria-label="Espaço reservado para visualizador de modelo 3D interativo">
              <div className="project-detail__model-heading">
                <span className="eyebrow">3D interativo / Three.js</span>
                <span>GLB / GLTF</span>
              </div>
              <div className="project-detail__model-placeholder">
                <span className="project-detail__model-cross" aria-hidden="true">×</span>
                <div>
                  <span className="eyebrow">MODELO 3D PENDENTE</span>
                  <h2>Prévia interativa do modelo</h2>
                  <p>O modelo 3D exportado será inserido aqui. Este espaço reservado é temporário.</p>
                </div>
                <span className="project-detail__model-corner" aria-hidden="true">3D</span>
              </div>
              <p className="project-detail__model-note">Este espaço está reservado para o projeto. Quando o arquivo GLB/glTF estiver disponível, o espaço reservado será substituído pelo modelo interativo em Three.js.</p>
            </section>
          )}

          {area === "3d" && displayModelUrl && (
            <div id="project-model" className="project-detail__model-anchor">
              {primaryModelAsset?.thumbnail && <img className="project-detail__model-thumbnail" src={primaryModelAsset.thumbnail} alt={`Miniatura do modelo 3D ${project.title}`} loading="lazy" />}
              <ThreeJSViewer modelUrl={displayModelUrl} modelTitle={project.title} />
            </div>
          )}

          {displayVideo && (
            <ProjectVideo
              title={project.title}
              video={displayVideo}
              poster={project.image}
            />
          )}

          {extraVideos.map((media) => (
            <ProjectVideo key={media.id} title={project.title} video={{ src: media.url, title: media.title || "Vídeo complementar", contentType: media.contentType }} poster={media.thumbnail || project.image} />
          ))}

          {(projectDownloads.length > 0 || extraModels.length > 0) && (
            <section id="project-downloads" className="project-detail__downloads" aria-label="Arquivos complementares do projeto">
              <div className="project-detail__story-heading"><span className="eyebrow">Materiais do projeto</span><h2>Documentos e arquivos complementares</h2></div>
              <ul>
                {[...projectDownloads, ...extraModels].map((media) => (
                  <li key={media.id}>
                    <a href={media.url} target="_blank" rel="noreferrer" type={media.contentType}>
                      <span>{media.title || (media.mediaType === "model3d" ? "Modelo 3D GLB" : media.mediaType === "document" ? "Documento PDF" : "Pacote ZIP")}</span>
                      <small>{media.mediaType.toUpperCase()} · {(media.sizeBytes / (1024 * 1024)).toFixed(2)} MB</small>
                    </a>
                    {media.description && <p>{media.description}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {galleryImages.length > 0 && (
            <section id="project-gallery" className="project-detail__preview" aria-label="Prévia visual do projeto">
              <div className="project-detail__preview-heading">
                <span className="eyebrow">Exploração visual</span>
                <span>{String(galleryImages.length).padStart(2, "0")} {galleryImages.length === 1 ? "IMAGEM" : "IMAGENS"}</span>
              </div>
              <ProjectGallery
                key={project.id}
                title={project.title}
                images={galleryImages}
                imageLabel={project.galleryLabel}
              />
            </section>
          )}

          {project.portfolioOrigin !== "professional-confidential" && (
            <ProjectArchitecture projectId={project.id} projectTitle={project.title} />
          )}

          {technicalBreakdown && (
            <section id="project-breakdown" className="project-detail__story" aria-labelledby="project-breakdown-title">
              <div className="project-detail__story-heading">
                <span className="eyebrow">Evidências / análise técnica</span>
                <h2 id="project-breakdown-title">{technicalBreakdown.title}</h2>
                <p>{technicalBreakdown.intro}</p>
              </div>
              <div className="project-detail__case-study">
                {technicalBreakdown.groups.map((group) => (
                  <section key={group.title}>
                    <span className="eyebrow">{group.evidence}</span>
                    <h3>{group.title}</h3>
                    <strong>{group.count}</strong>
                    <p>{group.description}</p>
                  </section>
                ))}
              </div>
              <div className="project-detail__case-study" aria-label="Limites das evidências disponíveis">
                <section>
                  <span className="eyebrow">Transparência técnica</span>
                  <h3>O que ainda não é possível afirmar</h3>
                  <ul>
                    {technicalBreakdown.limitations.map((limitation) => (
                      <li key={limitation}>{limitation}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </section>
          )}

          {project.caseStudy && (
            <section id="project-story" className="project-detail__story" aria-label="Processo e decisões do projeto">
              <div className="project-detail__story-heading">
                <span className="eyebrow">Por trás do projeto</span>
                <h2>Processo, decisões e resultado.</h2>
              </div>
              <div className="project-detail__case-study">
                {project.caseStudy.map((item, index) => (
                  <section key={item.title}>
                    <span className="project-detail__case-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="eyebrow">{item.title}</span>
                    <p>{item.description}</p>
                  </section>
                ))}
              </div>
            </section>
          )}

          {project.codeSample && (
            <section id="project-code" className="project-detail__code" aria-labelledby="project-code-title">
              <div className="project-detail__story-heading">
                <span className="eyebrow">{project.codeSample.language} / TRECHO DO CÓDIGO-FONTE</span>
                <h2 id="project-code-title">{project.codeSample.title}</h2>
              </div>
              <pre><code>{project.codeSample.code}</code></pre>
              <p>{project.codeSample.note}</p>
            </section>
          )}

          {project.realityCheck && (
            <div className="project-detail__case-study">
              <section>
                <span className="eyebrow">Escopo real</span>
                <p>{project.realityCheck}</p>
              </section>
            </div>
          )}

          <div id="project-facts" className="project-detail__facts">
            {project.tools.length > 0 && (
              <section>
                <span className="eyebrow">Ferramentas</span>
                <div className="tag-row">
                  {project.tools.map((tool) => <span key={tool}>{({ "Architecture study": "Estudo arquitetônico", "Historical references": "Referências históricas", "Concept design": "Design conceitual", "AI-assisted briefing": "Briefing com apoio de IA", Conditionals: "Estruturas condicionais" }[tool] ?? tool)}</span>)}
                </div>
              </section>
            )}
            <section>
              <span className="eyebrow">Situação</span>
              <p>{({ Complete: "Concluído", "In progress": "Em andamento", Planned: "Planejado", Archive: "Arquivo", Unspecified: "Etapa não informada" }[project.status] ?? project.status)}</p>
            </section>
          </div>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="section project-detail__related">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Mais projetos</span>
              <div>
                <h2 className="section-title">Mais projetos de {areaLabel}</h2>
              </div>
            </div>
            <div className="project-detail__links">
              {relatedProjects.map((item) => (
                <Link key={item.id} to={`/work/${area}/${item.id}`}>
                  <span>{item.number} / {({ Complete: "Concluído", "In progress": "Em andamento", Planned: "Planejado", Archive: "Arquivo", Unspecified: "Etapa não informada" }[item.status] ?? item.status)}</span>
                  <strong>{ptBRProjectContent[item.id]?.title || item.title}</strong>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
