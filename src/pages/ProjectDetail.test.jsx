import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProjectDetail from "./ProjectDetail.jsx";
vi.mock("../components/sections/ThreeJSViewer.jsx", () => ({
  default: ({ modelUrl }) => (
    <section role="region" aria-label="Cena 3D interativa" data-model-url={modelUrl}>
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
  it("prioritizes the project preview and exposes its image gallery", () => {
    renderProject();

    expect(screen.getByRole("heading", { name: "Visualização ATEM Mini Pro" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Prévia visual do projeto" })).toBeInTheDocument();
    expect(screen.getByRole("img", {
      name: "Renderização em três quartos de um switcher de vídeo ATEM Mini Pro",
    })).toBeInTheDocument();
    expect(screen.getByText("05 IMAGENS")).toBeInTheDocument();
  });

  it("passes the Playdate GLB asset to the interactive viewer", () => {
    renderProject("/work/3d/handheld-console");

    expect(screen.getByRole("heading", { name: "Console Playdate" })).toBeInTheDocument();
    const viewer = screen.getByRole("region", { name: /cena 3d interativa/i });
    expect(viewer).toBeInTheDocument();
    expect(viewer).toHaveAttribute("data-model-url", "/models/inbox/gameboy.glb");

    const video = screen.getByRole("region", { name: "Vídeo de Console Playdate" });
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
