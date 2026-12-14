import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Academic from "./Academic.jsx";
import TCC from "./TCC.jsx";
import Experience from "./Experience.jsx";
import EngineeringPlatformTimeline from "../components/sections/EngineeringPlatformTimeline.jsx";
import InteractiveLab from "./InteractiveLab.jsx";

vi.mock("../components/sections/ProceduralGeometryPreview.jsx", () => ({
  PROCEDURAL_TORUS_DEFAULTS: { radialSegments: 64, tubeSegments: 24, waveAmplitude: 0.16, twist: 0.35 },
  default: ({ radialSegments, tubeSegments, waveAmplitude, twist }) => (
    <div role="img" aria-label={`Geometria: ${radialSegments} radiais, ${tubeSegments} tubo, amplitude ${waveAmplitude.toFixed(2)}, torção ${twist.toFixed(2)}`} />
  ),
}));

vi.mock("../components/sections/MaterialLabPreview.jsx", () => ({
  default: ({ roughness, metalness, clearcoat, emissiveIntensity }) => (
    <div
      role="img"
      aria-label={`Prévia Three.js: rugosidade ${Math.round(roughness * 100)}%, metalness ${Math.round(metalness * 100)}%, verniz ${Math.round(clearcoat * 100)}%, emissão ${emissiveIntensity.toFixed(2)}`}
    />
  ),
}));

describe("portfolio journey pages", () => {
  it("describes academic work and links to the professional journey", () => {
    render(<MemoryRouter><Academic /></MemoryRouter>);
    expect(screen.queryByRole("heading", { name: "Estufa Inteligente" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Engineering Platform/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /SFI — Sistema Financeiro Inteligente/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nexo Analytics" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Novo NSA/i })).toBeInTheDocument();
    expect(screen.getByText(/não o nome oficial do produto/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /acessar meu currículo/i })).toHaveAttribute("href", "/curriculo");
  });

  it("does not present the TCC as started or approved", () => {
    render(<MemoryRouter><TCC /></MemoryRouter>);
    expect(screen.getByText(/proposta da equipe em preparação/i)).toBeInTheDocument();
    expect(screen.getByText(/não um nome oficial definido/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /portal cps web/i })).toHaveAttribute("href", "https://github.com/Lab-Tecnico-Etec/Portal-CPS-Web");
  });

  it("shows the EGT role and confirmed start date without inventing duties", () => {
    render(<MemoryRouter><Experience /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "EGT Engenharia" })).toBeInTheDocument();
    expect(screen.getByText(/Jovem Aprendiz · Desenvolvimento de Sistemas/)).toBeInTheDocument();
    expect(screen.getByText(/atividades, ferramentas e entregas serão detalhadas/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver currículo completo/i })).toHaveAttribute("href", "/curriculo");
  });

  it("renders the evidence-based Engineering Platform process tree", () => {
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /da visão à plataforma/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nascimento do repositório" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /01 \/ visão e concepção/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /como os módulos se conectam/i })).toBeInTheDocument();
    expect(screen.getByText("10 relações mapeadas")).toBeInTheDocument();
    expect(screen.getAllByText("Relação documentada").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Ver commits relacionados").length).toBe(10);
    expect(screen.getByText("17", { selector: "strong" })).toBeInTheDocument();
    expect(screen.getAllByText(/não necessariamente execução ou validação/i).length).toBeGreaterThan(0);
  });

  it("filters timeline milestones by area and search term", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    await user.selectOptions(screen.getByLabelText(/filtrar por área/i), "M4");
    expect(screen.getByRole("heading", { name: "CAD 2D e viewport interativo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Nascimento do repositório" })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/filtrar por área/i), "Todas");
    await user.type(screen.getByRole("searchbox", { name: /buscar na árvore/i }), "BIM");
    expect(screen.getByRole("heading", { name: "BIM, quantitativos e proveniência CAD" })).toBeInTheDocument();
    expect(screen.queryByText("Nascimento do repositório")).not.toBeInTheDocument();
  });

  it("updates real material parameters and restores their defaults", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><InteractiveLab /></MemoryRouter>);
    const [roughness, metalness, clearcoat, emissive] = screen.getAllByRole("slider");

    expect(roughness).toHaveValue("0.28");
    expect(screen.getByRole("img", { name: /rugosidade 28%, metalness 72%/i })).toBeInTheDocument();

    fireEvent.change(roughness, { target: { value: "0.6" } });
    expect(roughness).toHaveValue("0.6");
    expect(screen.getByRole("img", { name: /rugosidade 60%/i })).toBeInTheDocument();
    expect(screen.getByText(/roughness: 0.60/)).toBeInTheDocument();

    fireEvent.change(metalness, { target: { value: "0.2" } });
    fireEvent.change(clearcoat, { target: { value: "0.9" } });
    fireEvent.change(emissive, { target: { value: "1.1" } });
    expect(screen.getByRole("img", { name: /metalness 20%, verniz 90%, emissão 1.10/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /restaurar parâmetros/i }));
    expect(screen.getByRole("img", { name: /rugosidade 28%, metalness 72%, verniz 65%, emissão 0.25/i })).toBeInTheDocument();
  });

  it("updates procedural geometry parameters and restores their defaults", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><InteractiveLab /></MemoryRouter>);
    const sliders = screen.getAllByRole("slider");
    const [radial, tube, wave, twist] = sliders.slice(4);

    expect(radial).toHaveValue("64");
    expect(tube).toHaveValue("24");
    expect(screen.getByRole("img", { name: /64 radiais, 24 tubo/i })).toBeInTheDocument();

    fireEvent.change(radial, { target: { value: "96" } });
    fireEvent.change(tube, { target: { value: "40" } });
    fireEvent.change(wave, { target: { value: "0.4" } });
    fireEvent.change(twist, { target: { value: "1.25" } });
    expect(screen.getByRole("img", { name: /96 radiais, 40 tubo, amplitude 0.40, torção 1.25/i })).toBeInTheDocument();
    expect(screen.getByText(/radialSegments: 96/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /restaurar geometria/i }));
    expect(screen.getByRole("img", { name: /64 radiais, 24 tubo, amplitude 0.16, torção 0.35/i })).toBeInTheDocument();
  });
});
