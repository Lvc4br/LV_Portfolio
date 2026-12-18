import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProjectDetail from "./ProjectDetail.jsx";
vi.mock("../components/sections/ThreeJSViewer.jsx", () => ({
  default: ({ modelUrl, modelTitle = "Modelo 3D" }) => (
    <section role="region" aria-label={`Cena 3D interativa: ${modelTitle}`} data-model-url={modelUrl}>
      Visualizador 3D de teste
    </section>
  ),
}));


function renderProject(path = "/work/3d/atem-mini-pro") {
  const area = path.startsWith("/work/code/") ? "code" : "3d";
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={`/work/${area}/:id`} element={<ProjectDetail area={area} />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("project detail case study", () => {
  it("links study projects to their verified live demonstrations", () => {
    renderProject("/work/code/galeria-fotos");
    const galleryDemo = screen.getByRole("link", { name: /abrir demonstração online/i });
    expect(galleryDemo).toHaveAttribute("href", "https://lvc4br.github.io/Galeria/");
    expect(galleryDemo).toHaveAttribute("target", "_blank");
    expect(galleryDemo).toHaveAttribute("rel", "noreferrer");

    const { unmount } = renderProject("/work/code/game-tabuada");
    const gameDemo = screen.getByRole("link", { name: /jogar online/i });
    expect(gameDemo).toHaveAttribute("href", "https://lvc4br.github.io/Game-da-Tabuada/");
    unmount();
  });

  it("prioritizes the project preview and exposes its image gallery", () => {
    renderProject();

    expect(screen.getByRole("heading", { name: "Visualização ATEM Mini Pro" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Prévia visual do projeto" })).toBeInTheDocument();
    expect(screen.getByRole("img", {
      name: "Renderização em três quartos de um switcher de vídeo ATEM Mini Pro",
    })).toBeInTheDocument();
    expect(screen.getByText("05 IMAGENS")).toBeInTheDocument();
  });

  it("presents the seven published Estufa Inteligente evidence photos", () => {
    renderProject("/work/code/estufa-inteligente");

    expect(screen.getByRole("heading", { name: "Estufa Inteligente" })).toBeInTheDocument();
    const gallery = screen.getByRole("region", { name: "Galeria de imagens de Estufa Inteligente" });
    expect(within(gallery).getByRole("img", {
      name: "Vista frontal da maquete da Estufa Inteligente.",
    })).toHaveAttribute(
      "src",
      "https://raw.githubusercontent.com/Lab-Tecnico-Etec/Estufa-Inteligente/main/evidencias/fotos/WhatsApp%20Image%202026-12-03%20at%2018.39.18%20%281%29.jpeg",
    );
    expect(within(gallery).getByText("1 / 7")).toBeInTheDocument();
    expect(within(gallery).getAllByRole("button", { name: /mostrar imagem/i })).toHaveLength(7);
    expect(screen.getByRole("link", { name: /ver projeto colaborativo no github/i })).toHaveAttribute(
      "href",
      "https://github.com/Lab-Tecnico-Etec/Estufa-Inteligente",
    );
  });

  it("prioritizes the lead gallery image and defers secondary images", async () => {
    const user = userEvent.setup();
    renderProject();

    const leadImage = screen.getByRole("img", {
      name: "Renderização em três quartos de um switcher de vídeo ATEM Mini Pro",
    });
    expect(leadImage).toHaveAttribute("loading", "eager");
    expect(leadImage).toHaveAttribute("fetchpriority", "high");

    const secondThumbnail = screen.getByRole("button", { name: /mostrar imagem 2:/i }).querySelector("img");
    expect(secondThumbnail).toHaveAttribute("loading", "lazy");

    await user.click(screen.getByRole("button", { name: /mostrar imagem 2:/i }));
    const selectedImage = screen.getByRole("img", { name: /ângulo alternativo/i });
    expect(selectedImage).toHaveAttribute("loading", "lazy");
    expect(selectedImage).toHaveAttribute("fetchpriority", "auto");
  });

  it("labels rendered images and historical reference plates accurately", () => {
    renderProject();
    expect(screen.getByText("Render 3D")).toBeInTheDocument();

    const { unmount } = renderProject("/work/3d/colosseum");
    expect(screen.getByText("Referência histórica")).toBeInTheDocument();
    unmount();
    renderProject("/work/3d/jewelry");
    expect(screen.getByText("Painel conceitual")).toBeInTheDocument();
  });

  it("provides contextual in-page navigation to only the available project sections", () => {
    renderProject();

    const navigation = screen.getByRole("navigation", { name: "Navegação do estudo de caso" });
    expect(within(navigation).getByRole("link", { name: "Galeria" })).toHaveAttribute("href", "#project-gallery");
    expect(within(navigation).getByRole("link", { name: "Processo" })).toHaveAttribute("href", "#project-story");
    expect(within(navigation).getByRole("link", { name: "Detalhes" })).toHaveAttribute("href", "#project-facts");
    expect(within(navigation).queryByRole("link", { name: "Vídeo" })).not.toBeInTheDocument();
    expect(document.getElementById("project-gallery")).toBeInTheDocument();
    expect(document.getElementById("project-story")).toBeInTheDocument();
    expect(document.getElementById("project-facts")).toBeInTheDocument();
  });

  it("shows the correct type for material and wireframe studies in the planetary gallery", async () => {
    const user = userEvent.setup();
    renderProject("/work/3d/planetary-scene");
    expect(screen.getByText("Render 3D")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /mostrar imagem 7:/i }));
    expect(screen.getAllByText("Estudo de material")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: /mostrar imagem 8:/i }));
    expect(screen.getByText("Estudo de malha")).toBeInTheDocument();
  });

  it("presents a verified technical breakdown and explicit evidence limits for the planetary scene", () => {
    renderProject("/work/3d/planetary-scene");

    const navigation = screen.getByRole("navigation", { name: "Navegação do estudo de caso" });
    expect(within(navigation).getByRole("link", { name: "Leitura técnica" })).toHaveAttribute("href", "#project-breakdown");

    const breakdown = screen.getByRole("region", { name: "Leitura técnica das evidências" });
    expect(within(breakdown).getByRole("heading", { name: "Leitura técnica das evidências" })).toBeInTheDocument();
    expect(within(breakdown).getByText("6 registros")).toBeInTheDocument();
    expect(within(breakdown).getAllByText("1 registro")).toHaveLength(2);
    expect(within(breakdown).getByRole("heading", { name: "O que ainda não é possível afirmar" })).toBeInTheDocument();
    expect(within(breakdown).getByText(/não há arquivos-fonte de cena vinculados/i)).toBeInTheDocument();
  });

  it("presents an evidence-based technical breakdown for the ATEM Mini Pro", () => {
    renderProject("/work/3d/atem-mini-pro");

    const navigation = screen.getByRole("navigation", { name: "Navegação do estudo de caso" });
    expect(within(navigation).getByRole("link", { name: "Leitura técnica" })).toHaveAttribute("href", "#project-breakdown");

    const breakdown = screen.getByRole("region", { name: "Leitura técnica das evidências" });
    expect(within(breakdown).getByText("3 imagens")).toBeInTheDocument();
    expect(within(breakdown).getAllByText("1 imagem")).toHaveLength(2);
    expect(within(breakdown).getByRole("heading", { name: "Conexões traseiras" })).toBeInTheDocument();
    expect(within(breakdown).getByText(/não disponibiliza um arquivo-fonte Blender/i)).toBeInTheDocument();
    expect(within(breakdown).getByText(/não comprovam dimensões, tolerâncias/i)).toBeInTheDocument();
  });

  it("presents an evidence-based technical breakdown for the laser interaction study", () => {
    renderProject("/work/3d/laser-study");

    const navigation = screen.getByRole("navigation", { name: "Navegação do estudo de caso" });
    expect(within(navigation).getByRole("link", { name: "Leitura técnica" })).toHaveAttribute("href", "#project-breakdown");
    expect(within(navigation).getByRole("link", { name: "Vídeo" })).toHaveAttribute("href", "#project-video");

    const breakdown = screen.getByRole("region", { name: "Leitura técnica das evidências" });
    expect(within(breakdown).getAllByText("2 imagens")).toHaveLength(2);
    expect(within(breakdown).getByText("1 vídeo")).toBeInTheDocument();
    expect(within(breakdown).getByRole("heading", { name: "O que ainda não é possível afirmar" })).toBeInTheDocument();
    expect(within(breakdown).getByText(/não há evidência publicada de valores de emissão/i)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Vídeo de Estudo de interação com laser" })).toBeInTheDocument();
  });

  it("shows only the relevant navigation anchors for a prototype and a video/model project", () => {
    const { unmount } = renderProject("/work/code/pizzeria-site");
    const pizzeriaNavigation = screen.getByRole("navigation", { name: "Navegação do estudo de caso" });
    expect(within(pizzeriaNavigation).getByRole("link", { name: "Protótipo" })).toHaveAttribute("href", "#project-prototype");
    expect(within(pizzeriaNavigation).queryByRole("link", { name: "Visualização 3D" })).not.toBeInTheDocument();
    expect(document.getElementById("project-prototype")).toBeInTheDocument();

    unmount();
    renderProject("/work/3d/handheld-console");
    const handheldNavigation = screen.getByRole("navigation", { name: "Navegação do estudo de caso" });
    expect(within(handheldNavigation).getByRole("link", { name: "Visualização 3D" })).toHaveAttribute("href", "#project-model");
    expect(within(handheldNavigation).getByRole("link", { name: "Vídeo" })).toHaveAttribute("href", "#project-video");
    expect(document.getElementById("project-model")).toBeInTheDocument();
    expect(document.getElementById("project-video")).toBeInTheDocument();
  });

  it("uses a procedural cube in the Playdate interactive viewer while preserving video and renders", () => {
    renderProject("/work/3d/handheld-console");

    expect(screen.getByRole("heading", { name: "Console Playdate" })).toBeInTheDocument();
    const viewer = screen.getByRole("region", { name: /cena 3d interativa: cubo de teste/i });
    expect(viewer).toBeInTheDocument();
    expect(viewer).not.toHaveAttribute("data-model-url");
    expect(screen.getByText(/este cubo procedural serve apenas para testar/i)).toBeInTheDocument();

    const video = screen.getByRole("region", { name: "Vídeo de Console Playdate" });
    const mediaElement = video.querySelector("video");
    expect(mediaElement).toHaveProperty("muted", true);
    expect(mediaElement).toHaveProperty("defaultMuted", true);
    const gallery = screen.getByRole("region", { name: "Prévia visual do projeto" });
    expect(viewer.compareDocumentPosition(video) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(video.compareDocumentPosition(gallery) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("changes the selected image with accessible gallery controls", async () => {
    const user = userEvent.setup();
    renderProject();

    await user.click(screen.getByRole("button", { name: "Próxima imagem" }));
    expect(screen.getByRole("img", {
      name: "Renderização do ATEM Mini Pro por um ângulo alternativo",
    })).toBeInTheDocument();
    expect(screen.getByText("2 / 5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Imagem anterior" }));
    expect(screen.getByRole("img", {
      name: "Renderização em três quartos de um switcher de vídeo ATEM Mini Pro",
    })).toBeInTheDocument();
  });


  it("embeds the pizzeria prototype in an isolated frame", () => {
    renderProject("/work/code/pizzeria-site");

    const prototype = screen.getByTitle("Protótipo interativo de Site da pizzaria");
    expect(prototype).toHaveAttribute("src", "/pizzeria-wireframes.html");
    expect(prototype).toHaveAttribute("sandbox", "allow-scripts");
    expect(screen.getByRole("region", {
      name: "Protótipo interativo do projeto",
    })).toBeInTheDocument();
    expect(screen.getByText(/não se conecta a um sistema real de pedidos/i)).toBeInTheDocument();
  });

  it("shows the original Java excerpt without presenting it as browser execution", () => {
    renderProject("/work/code/java-fundamentals-etec");

    expect(screen.getByRole("heading", { name: "Fundamentos de Java (ETEC)" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "A1.java / média aritmética" })).toBeInTheDocument();
    expect(screen.getByText(/não é executado no ambiente de programação do navegador/i)).toBeInTheDocument();
    expect(screen.getByText(/import java.util.Scanner/)).toBeInTheDocument();
  });

  it("withholds an unverified source link for the Ice Cream Panda project", () => {
    renderProject("/work/code/ice-cream-panda");

    expect(screen.getByText(/repositório de grupo atualmente vinculado documenta um projeto separado chamado Sorveteria/i)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /view source/i })).not.toBeInTheDocument();
  });

  it("keeps the process and return navigation available", () => {
    renderProject();

    expect(screen.getByRole("region", {
      name: "Processo e decisões do projeto",
    })).toBeInTheDocument();
    expect(screen.getByRole("heading", {
      name: "Processo, decisões e resultado.",
    })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /todos os projetos de 3d/i })).toHaveAttribute("href", "/work/3d");
  });
});
