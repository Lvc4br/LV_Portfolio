import { fireEvent, render, screen, within } from "@testing-library/react";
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
    expect(screen.getByRole("heading", { name: "Estufa Inteligente" })).toBeInTheDocument();
    expect(screen.getByText(/planejamento · aprovação pendente/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver experiência/i })).toHaveAttribute("href", "/experience");
  });

  it("highlights the TCC ecosystem in the academic journey without presenting it as approved", () => {
    render(<MemoryRouter><Academic /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /um ecossistema digital para conectar gestão escolar/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "NSA 2.0" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Portal CPS" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /acompanhar o TCC/i })).toHaveAttribute("href", "/academic/tcc");
    expect(screen.getByText(/aprovação da ETEC\/orientador, escopo final, cronograma e entregas ainda precisam ser confirmados/i)).toBeInTheDocument();
  });

  it("does not present the TCC as started or approved", () => {
    render(<MemoryRouter><TCC /></MemoryRouter>);
    expect(screen.getByText(/planejamento · aprovação pendente/i)).toBeInTheDocument();
    expect(screen.getByText(/a equipe definiu como proposta de TCC/i)).toBeInTheDocument();
    expect(screen.getByText(/não equivalem à aprovação institucional nem ao início ou conclusão do TCC/i)).toBeInTheDocument();
  });

  it("shows the EGT role and confirmed start date without inventing duties", () => {
    render(<MemoryRouter><Experience /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "EGT Engenharia" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /da visão à plataforma/i })).toBeInTheDocument();
    expect(screen.getByText(/Jovem Aprendiz · Desenvolvimento de Sistemas/)).toBeInTheDocument();
    expect(screen.getByText(/atividades, ferramentas e entregas serão detalhadas/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver currículo completo/i })).toHaveAttribute("href", "/curriculo");
  });

  it("renders the evidence-based Engineering Platform process tree", () => {
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /da visão à plataforma/i })).toBeInTheDocument();
    expect(screen.getByText("Nascimento do repositório")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /01 \/ visão e concepção/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /como os módulos se conectam/i })).toBeInTheDocument();
    expect(screen.getByText("10 relações mapeadas")).toBeInTheDocument();
    expect(screen.getAllByText("Relação documentada").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Ver commits relacionados").length).toBe(10);
    expect(screen.getByText("17", { selector: "strong" })).toBeInTheDocument();
    expect(screen.getAllByText(/não necessariamente execução ou validação/i).length).toBeGreaterThan(0);
  });

  it("distinguishes module prerequisites, integrations and release gates", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /o que precisa existir para cada módulo avançar/i })).toBeInTheDocument();
    expect(screen.getByText("14 relações · 9 gates abertos")).toBeInTheDocument();
    expect(screen.getAllByText(/M3 → M4/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/M5 → M6/).length).toBeGreaterThan(0);
    expect(screen.getByText(/não é bloqueio para todo o protótipo BIM/i)).toBeInTheDocument();
    expect(screen.getByText(/não é pré-requisito para o solver isolado/i)).toBeInTheDocument();
    expect(screen.getByText(/M12 só pode qualificar capacidades efetivamente implementadas/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/selecionar módulo/i), "M8");
    expect(screen.getByText("M8 · Análise não profissional")).toBeInTheDocument();
    expect(screen.queryByText("M4 · CAD 2D ainda não qualificado")).not.toBeInTheDocument();
    expect(screen.getAllByText(/M7 → M8/).length).toBeGreaterThan(0);
    expect(screen.getByText(/ordem recomendada ou qualificação de release/i)).toBeInTheDocument();
  });

  it("renders commit-backed evolution tracks with before/after maturity and evidence links", async () => {
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /a evolução registrada, etapa por etapa/i })).toBeInTheDocument();
    expect(screen.getByText("16 trilhas · 25 commits")).toBeInTheDocument();
    expect(screen.getAllByText(/AUD-M3-001/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/O que foi versionado/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/O que ainda precisa ser provado/).length).toBeGreaterThan(0);
    expect(screen.getByText(/A auditoria começa em M3 porque as trilhas M1\/M2/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /f26d2c5490df/i })).toHaveAttribute("href", expect.stringContaining("/commit/f26d2c5490dfbc3fb8f2b254df3ca6042a6c32ec"));
  });

  it("renders critical retrospective with evidence, trade-offs and module filtering", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /o que a engenharia ensinou até aqui/i })).toBeInTheDocument();
    expect(screen.getByText("12 registros · 10 decisões")).toBeInTheDocument();
    expect(screen.getByText(/A maturidade cresceu de forma desigual/i)).toBeInTheDocument();
    expect(screen.getByText(/A principal dívida transversal é a validação executável/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Não executar código não confiável no processo principal/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ausência de sandbox real para extensões e ações automatizadas/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/As quatro lições competitivas são referências/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/selecionar módulo/i), "M8");
    expect(screen.getAllByText(/Solver estrutural 2D experimental não qualificado/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Handlers e implementações duplicados no viewport Qt/i)).not.toBeInTheDocument();
  });

  it("renders deep project analysis, risk priorities and staged recommendations", () => {
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /da ambição à entrega demonstrável/i })).toBeInTheDocument();
    expect(screen.getByText("14 prioridades · 9 dimensões")).toBeInTheDocument();
    expect(screen.getByText(/Build e CTest não executados no HEAD/i)).toBeInTheDocument();
    expect(screen.getByText(/Parser parcial sem corpus adversarial executado/i)).toBeInTheDocument();
    expect(screen.getByText(/Onda 1 — confiança técnica/i)).toBeInTheDocument();
    expect(screen.getByText(/Onda 4 — qualificação de produto/i)).toBeInTheDocument();
    expect(screen.getByText(/Implementação paralela de Creative e Industrial/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Análise crítica profunda da Engineering Platform/i })).toHaveAttribute("href", expect.stringContaining("analise-critica-profunda"));
  });

  it("filters timeline milestones by area and search term", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    await user.selectOptions(screen.getByLabelText(/filtrar por área/i), "M4");
    expect(screen.getAllByText("CAD 2D e viewport interativo").length).toBeGreaterThan(0);
    expect(screen.queryByText("Nascimento do repositório")).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/filtrar por área/i), "Todas");
    await user.type(screen.getByRole("searchbox", { name: /buscar na árvore/i }), "BIM");
    expect(screen.getAllByText("BIM, quantitativos e proveniência CAD").length).toBeGreaterThan(0);
    expect(screen.queryByText("Nascimento do repositório")).not.toBeInTheDocument();
  });


  it("explores module status, delivered scope, pending work and evidence", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByText("12 módulos mapeados")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/selecionar módulo/i), "M6");
    expect(screen.getByRole("heading", { name: "BIM e ponte CAD–BIM" })).toBeInTheDocument();
    await user.click(screen.getByText(/ver escopo, pendências e evidências/i));
    expect(screen.getByText(/IFC import\/export, round-trip, migrações e fixtures reais/i)).toBeInTheDocument();
    expect(screen.getByText(/Schema BIM 0\.4\.0 e persistência nativa v3 com leitura v1\/v2/i)).toBeInTheDocument();
    expect(screen.getByText(/Reidratar e sincronizar BIM com M3/i)).toBeInTheDocument();
    expect(screen.getByText(/Welding topológico da tesselação OCCT para o medidor de malha/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /41a4f3e367/i }).some((link) => link.getAttribute("href")?.includes("/commit/41a4f3e367"))).toBe(true);
  });

  it("explains documented technical decisions and their evidence limits", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /por que o projeto tomou este caminho/i })).toBeInTheDocument();
    expect(screen.getByText("10 decisões reconstruídas")).toBeInTheDocument();
    expect(screen.getAllByText("Manter as fundações técnicas substituíveis").length).toBeGreaterThan(0);
    await user.click(screen.getAllByText(/problema, decisão, consequências e fontes/i)[1]);
    expect(screen.getAllByText(/sem aprová-los como fundações definitivas de produção/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/deliberadamente adiado/i).length).toBeGreaterThan(0);
    await user.selectOptions(screen.getByLabelText(/selecionar módulo/i), "M6");
    expect(screen.getAllByText("Projetar BIM no modelo genérico M3 por adapter explícito").length).toBeGreaterThan(0);
    expect(screen.queryByText("Manter as fundações técnicas substituíveis")).not.toBeInTheDocument();
  });

  it("tracks internal failures, corrective actions and competitor lessons", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /o que deu errado — e o que aprendemos/i })).toBeInTheDocument();
    expect(screen.getByText("12 registros internos · 4 lições externas")).toBeInTheDocument();
    expect(screen.getAllByText("Handlers e implementações duplicados no viewport Qt").length).toBeGreaterThan(0);
    const duplicateHandlerTitle = screen.getAllByText("Handlers e implementações duplicados no viewport Qt").find((element) => element.tagName === "H5");
    const duplicateHandlerCard = duplicateHandlerTitle?.closest("article");
    expect(duplicateHandlerCard).not.toBeNull();
    await user.click(within(duplicateHandlerCard).getByText(/ver causa, correção e prevenção/i));
    expect(within(duplicateHandlerCard).getByText(/bloco antigo duplicado removido no commit 7b82447/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/selecionar módulo/i), "M6");
    expect(screen.getAllByText("IFC não qualificado e ponte BIM–M3 unidirecional").length).toBeGreaterThan(0);
    expect(screen.queryByText("Handlers e implementações duplicados no viewport Qt")).not.toBeInTheDocument();
    expect(screen.getByText(/advisories Bentley demonstram o peso de dependências transitivas/i)).toBeInTheDocument();
    expect(screen.getByText(/Itens competitivos representam lições de classes de risco públicas, não prova de que a Engineering Platform tenha a mesma falha/i)).toBeInTheDocument();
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

  it("shows the Engineering Platform maturity audit with commit evidence and validation caveats", () => {
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /o que mudou — e o que ainda precisa ser provado/i })).toBeInTheDocument();
    expect(screen.getAllByText(/recuperação após interrupção na rotação do backup/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByText(/ver evolução, commits e o que falta provar/i)[0]);
    expect(screen.getAllByText(/teste escrito; nenhuma aprovação de runtime pode ser inferida/i).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /f26d2c5490/i }).length).toBeGreaterThan(0);
  });

  it("extends the maturity audit through modules M5 to M12 without inventing commit evidence", () => {
    render(<MemoryRouter><EngineeringPlatformTimeline /></MemoryRouter>);
    expect(screen.getAllByText(/inspeção de sólidos OCCT e medição de área de superfície/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/solver de treliças 2D permanece experimental e sem validação profissional/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/merge local e journal append-only não equivalem a colaboração em rede/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/qualificação passa a exigir OpenSSL com suporte Ed25519/i).length).toBeGreaterThan(0);
  });
});
