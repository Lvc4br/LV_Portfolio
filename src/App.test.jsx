import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, vi } from "vitest";
import App from "./App.jsx";
import Contact from "./components/sections/Contact.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import tracker from "./lib/analytics.js";

beforeEach(() => {
  vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test");
  vi.stubEnv("VITE_CONTACT_ENABLED", "true");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function renderAppAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  await screen.findByRole("heading", { level: 1 });
}

describe("portfolio navigation", () => {
  it.each([
    ["/about", "Sobre Luca Toniolo — LV Digital Works", /Conheça o trabalho de Luca Toniolo entre computação gráfica 3D/i],
    ["/contact", "Contato — LV Digital Works", /Canais profissionais e perfis públicos de Luca Toniolo/i],
  ])("keeps Portuguese route metadata for %s", async (path, title, description) => {
    await renderAppAt(path);
    await waitFor(() => expect(document.title).toBe(title));
    expect(document.querySelector('meta[name="description"]')?.content).toMatch(description);
  });

  it("renders the home page at the root path", async () => {
    await renderAppAt("/");

    expect(screen.getByRole("heading", { name: /Crio experiências digitais por meio da/i })).toBeInTheDocument();
  });

  it("opens the complete project list at the top without smooth-scroll drift", async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    await renderAppAt("/");

    await user.click(screen.getByRole("link", { name: "Ver todos os projetos" }));
    await screen.findByRole("heading", { name: (_, element) => element?.tagName === "H1" && /Uma prática\s*em evolução\./i.test(element.textContent) });

    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: "instant" });
    scrollTo.mockRestore();
  });

  it("shows the CV with the portfolio contact form instead of publishing direct contact details", async () => {
    await renderAppAt("/curriculo");

    expect(screen.getByRole("heading", { name: "Luca Toniolo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /contato pelo formulário do portfólio/i })).toHaveAttribute("href", "/contact");
    expect(screen.queryByText(/lucatoniolo\.br@gmail\.com/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/95968-5911/)).not.toBeInTheDocument();
  });

  it("renders the programming page at /work/code", async () => {
    await renderAppAt("/work/code");

    expect(screen.getByRole("heading", { name: /todos os projetos de programação\./i })).toBeInTheDocument();
  });

  it("presents the Java exercises as an archive and identifies the if-only challenges", async () => {
    const user = userEvent.setup();
    await renderAppAt("/work/code");

    await user.click(screen.getByRole("link", { name: /fundamentos de java \(etec\)/i }));
    // Wait for the detail route, not the same project title in the listing card.
    await screen.findByRole("link", { name: /todos os projetos de programação/i });

    expect(screen.getByRole("heading", { name: /fundamentos de java \(etec\)/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /fotografia aproximada de código com realce de sintaxe na tela de um computador/i })).toBeInTheDocument();
    expect(screen.getByText(/as listas d e f apresentam desafios resolvidos utilizando apenas estruturas if/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver repositório java/i })).toHaveAttribute(
      "href",
      "https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas"
    );
  });

  it("renders the ATEM Mini Pro and Playdate image galleries", async () => {
    await renderAppAt("/work/3d/atem-mini-pro");

    expect(screen.getAllByRole("button", { name: /mostrar imagem/i })).toHaveLength(5);
    cleanup();

    await renderAppAt("/work/3d/handheld-console");

    expect(screen.getByRole("heading", { name: "Console Playdate" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /mostrar imagem/i })).toHaveLength(5);
  });

  it.each([
    ["/work/3d/coca-cola-bottle", "Garrafa Coca-Cola", 2],
    ["/work/3d/planetary-scene", "Cena planetária", 8],
    ["/work/3d/laser-study", "Estudo de interação com laser", 4],
  ])("renders the %s project gallery", async (path, title, imageCount) => {
    await renderAppAt(path);

    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /mostrar imagem/i })).toHaveLength(imageCount);
  });

  it.each([
    ["/work/code/nexo-analytics", "Nexo Analytics", "Fluxo de telemetria", "API FastAPI"],
    ["/work/code/java-lab", "Java Lab", "Fluxo de execução Java", "Judge0 CE"],
    ["/work/code/sfi", "SFI — Sistema Financeiro Inteligente", "Arquitetura do núcleo financeiro", "PostgreSQL / Neon"],
    ["/work/code/tcc-etec", "TCC — Portal Etec Web + NSA (planejado)", "Estrutura do TCC", "NSA — Em breve"],
    ["/work/code/engineering-platform", "Engineering Platform", "Marcos de engenharia", "M3"],
    ["/work/code/collaboration-platform", "Collaboration Platform", "Fundação de colaboração", "Protocolo"],
    ["/work/code/diagnostics", "Diagnostics", "Arquitetura conceitual", "Runtime / SDK"],
    ["/work/code/universal-cicd", "Universal CI/CD", "Pipeline de automação", "Relatório JSON"],
  ])("shows an evidence-labeled architecture diagram for %s", async (path, project, heading, node) => {
    await renderAppAt(path);

    expect(screen.getByRole("heading", { name: project })).toBeInTheDocument();
    const diagram = screen.getByRole("region", { name: "Diagrama de arquitetura do projeto " + project });
    expect(diagram).toBeInTheDocument();
    expect(within(diagram).getByRole("heading", { name: heading })).toBeInTheDocument();
    expect(within(diagram).getByText(node)).toBeInTheDocument();
    if (project === "Universal CI/CD") {
      expect(within(diagram).getByText("Aprovação")).toBeInTheDocument();
    }
  });

  it("shows the verified Universal CI/CD source excerpt and repository link", async () => {
    await renderAppAt("/work/code/universal-cicd");

    expect(screen.getByRole("heading", { name: /cicd\.ps1 \/ execução com aprovação/i })).toBeInTheDocument();
    expect(screen.getByText(/sem -Approve, a execução permanece em simulação/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver repositório no github/i })).toHaveAttribute(
      "href",
      "https://github.com/Lvc4br/Especifica-o-Universal-CI-CD-"
    );
  });

  it("renders the Colosseum gallery and allows selecting an image", async () => {
    const user = userEvent.setup();
    await renderAppAt("/work/3d/colosseum");

    expect(screen.getAllByRole("button", { name: /mostrar imagem/i })).toHaveLength(12);
    expect(screen.getByRole("button", { name: /mostrar imagem 10: estudo arquitetônico do segundo andar/i }))
      .toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /mostrar imagem 2:/i }));
    expect(screen.getByRole("img", { name: /elevação principal/i })).toBeInTheDocument();
  });

  it("resets the selected image when navigating to another project", async () => {
    const user = userEvent.setup();
    await renderAppAt("/work/3d/atem-mini-pro");

    await user.click(screen.getByRole("button", { name: /mostrar imagem 3:/i }));
    expect(screen.getByRole("img", { name: /renderização do atem mini pro em ângulo baixo/i })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /coliseu/i }));

    expect(screen.getByRole("img", { name: /planta geral do coliseu por níveis/i })).toBeInTheDocument();
    expect(screen.getByText("1 / 12")).toBeInTheDocument();
  });

  it("does not zoom project images and keeps gallery navigation available", async () => {
    const user = userEvent.setup();
    await renderAppAt("/work/3d/colosseum");

    await user.click(screen.getByRole("img", { name: /planta geral do coliseu por níveis/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /enlarge image:/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Próxima imagem" }));
    expect(screen.getByRole("img", { name: /elevação principal/i })).toBeInTheDocument();
  });

  it("renders the jewelry concept board and supporting references", async () => {
    await renderAppAt("/work/3d/jewelry");

    expect(screen.getAllByRole("button", { name: /mostrar imagem/i })).toHaveLength(4);
    expect(screen.getByAltText(/painel conceitual da constelação floral/i)).toBeInTheDocument();
  });

  it("includes the modal image in the Ice Cream Panda project gallery", async () => {
    await renderAppAt("/work/code/ice-cream-panda");

    expect(screen.getByRole("button", { name: /mostrar imagem 2: design do modal do projeto ice cream panda/i }))
      .toBeInTheDocument();
  });

  it("renders a 404 page for invalid routes", async () => {
    await renderAppAt("/rota-inexistente");

    expect(screen.getByRole("heading", { name: /esta página não existe/i })).toBeInTheDocument();
  });
});

describe("responsive navigation controls", () => {
  it("identifies the LV Digital Works brand in the primary navigation", () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "LV Digital Works — Início" })).toHaveTextContent("LV DIGITAL WORKS");
  });

  it("opens the mobile navigation and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const menuButton = screen.getByRole("button", { name: "Menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toHaveClass("is-open");
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).not.toHaveClass("is-open");
  });

  it("persists the selected Atelier Silver theme and updates browser chrome", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    localStorage.setItem("portfolio-theme", "dark");
    const themeColor = document.createElement("meta");
    themeColor.name = "theme-color";
    document.head.appendChild(themeColor);

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /mudar para o tema claro/i }));

    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("portfolio-theme")).toBe("light");
    expect(themeColor).toHaveAttribute("content", "#F0EFEC");

    themeColor.remove();
    localStorage.clear();
  });

  it("closes the mobile navigation after selecting a destination", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(screen.getByRole("link", { name: "Projetos" }));

    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("route metadata", () => {
  it("sets a project-specific title, description, and canonical URL", async () => {
    await renderAppAt("/work/3d/atem-mini-pro");

    expect(document.title).toBe("Visualização ATEM Mini Pro — Luca Toniolo");
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      "content",
      expect.stringContaining("forma industrial")
    );
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://luca-toniolo.vercel.app/work/3d/atem-mini-pro"
    );
    expect(document.querySelector('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://luca-toniolo.vercel.app/work/3d/atem-mini-pro"
    );
  });

  it("marks unknown routes as non-indexable", async () => {
    await renderAppAt("/rota-inexistente");

    expect(document.title).toBe("Página não encontrada — Luca Toniolo");
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, follow"
    );
  });
});

describe("contact form", () => {
  it("submits successfully and shows a confirmation message", async () => {
    const user = userEvent.setup();
    const trackSpy = vi.spyOn(tracker, "track");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "received" }) }));

    render(<Contact />);

    await user.type(screen.getByLabelText(/^nome/i), "Luca");
    await user.type(screen.getByLabelText(/^e-mail/i), "luca@example.com");
    await user.type(screen.getByLabelText(/^mensagem/i), "Hello, I would like to talk about a project.");
    await user.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(await screen.findByRole("status")).toHaveTextContent(/sua mensagem foi enviada com sucesso/i);
    expect(trackSpy.mock.calls).toEqual([["contact_submit"]]);
  });

  it("shows an error message when the request fails", async () => {
    const user = userEvent.setup();
    const trackSpy = vi.spyOn(tracker, "track");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")));

    render(<Contact />);

    await user.type(screen.getByLabelText(/^nome/i), "Luca");
    await user.type(screen.getByLabelText(/^e-mail/i), "luca@example.com");
    await user.type(screen.getByLabelText(/^mensagem/i), "This should fail");
    await user.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/não foi possível enviar/i);
    expect(trackSpy).not.toHaveBeenCalled();
  });

  it("shows an error when the server responds with a non-success status", async () => {
    const user = userEvent.setup();
    const trackSpy = vi.spyOn(tracker, "track");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    render(<Contact />);

    await user.type(screen.getByLabelText(/^nome/i), "Luca");
    await user.type(screen.getByLabelText(/^e-mail/i), "luca@example.com");
    await user.type(screen.getByLabelText(/^mensagem/i), "Please contact me.");
    await user.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/não foi possível enviar/i);
    expect(trackSpy).not.toHaveBeenCalled();
  });

  it("disables submission while the request is pending", async () => {
    const user = userEvent.setup();
    let resolveRequest;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { resolveRequest = resolve; })));
    render(<Contact />);

    await user.type(screen.getByLabelText(/^nome/i), "Luca");
    await user.type(screen.getByLabelText(/^e-mail/i), "luca@example.com");
    await user.type(screen.getByLabelText(/^mensagem/i), "Please contact me.");
    await user.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(screen.getByRole("button", { name: /enviando/i })).toBeDisabled();
    resolveRequest({ ok: true, json: async () => ({ status: "received" }) });
    expect(await screen.findByRole("status")).toHaveTextContent(/enviada com sucesso/i);
    expect(screen.getByRole("button", { name: /enviar mensagem/i })).toBeEnabled();
  });

  it("uses native required and email validation before enviando", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Contact />);
    const form = screen.getByRole("button", { name: /enviar mensagem/i }).closest("form");

    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));
    expect(form).not.toBeValid();
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/^nome/i), "Luca");
    await user.type(screen.getByLabelText(/^e-mail/i), "not-an-email");
    await user.type(screen.getByLabelText(/^mensagem/i), "Hello");
    await user.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    expect(form).not.toBeValid();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("clears the form fields after a successful submission", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "received" }) }));
    render(<Contact />);

    await user.type(screen.getByLabelText(/^nome/i), "Luca");
    await user.type(screen.getByLabelText(/^e-mail/i), "luca@example.com");
    await user.type(screen.getByLabelText(/^mensagem/i), "Please contact me.");
    await user.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    await user.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(screen.getByLabelText(/^nome/i)).toHaveValue("");
    expect(screen.getByLabelText(/^e-mail/i)).toHaveValue("");
    expect(screen.getByLabelText(/^mensagem/i)).toHaveValue("");
    expect(screen.getByText("0 / 280")).toBeInTheDocument();
  });

  it.each([
    ["/work/code/ged-engineering-documents", "GED — Projeto profissional da EGT Engenharia"],
    ["/work/code/ponte-egt", "Ponte — Projeto profissional da EGT Engenharia"],
  ])("presents %s as confidential professional work without architecture disclosure", async (path, title) => {
    await renderAppAt(path);
    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByText(/conteúdo restrito|não oferece o projeto/i)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /diagrama de arquitetura/i })).not.toBeInTheDocument();
  });
});
