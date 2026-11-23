import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, vi } from "vitest";
import App from "./App.jsx";
import Contact from "./components/sections/Contact.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import tracker from "./lib/analytics.js";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("portfolio navigation", () => {
  it("renders the home page at the root path", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /3d × code/i })).toBeInTheDocument();
  });

  it("renders the programming page at /work/code", () => {
    render(
      <MemoryRouter initialEntries={["/work/code"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /all programming work\./i })).toBeInTheDocument();
  });

  it("presents the Java exercises as an archive and identifies the if-only challenges", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/work/code"]}>
        <App />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("link", { name: /java fundamentals \(etec\)/i }));

    expect(screen.getByRole("heading", { name: /java fundamentals \(etec\)/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /syntax-highlighted code on a computer screen/i })).toBeInTheDocument();
    expect(screen.getByText("If-only challenges").parentElement).toHaveTextContent(
      /lists d and f are challenges solved using only if statements/i
    );
    expect(screen.getByRole("link", { name: /view java repository/i })).toHaveAttribute(
      "href",
      "https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas"
    );
  });

  it("renders the ATEM Mini Pro and Playdate image galleries", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/work/3d/atem-mini-pro"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByRole("button", { name: /show image/i })).toHaveLength(5);
    unmount();

    render(
      <MemoryRouter initialEntries={["/work/3d/handheld-console"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /playdate console/i })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /show image/i })).toHaveLength(5);
  });

  it.each([
    ["/work/3d/coca-cola-bottle", "Coca-Cola Bottle", 2],
    ["/work/3d/planetary-scene", "Planetary Scene", 8],
    ["/work/3d/laser-study", "Laser Interaction Study", 4],
  ])("renders the %s project gallery", (path, title, imageCount) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /show image/i })).toHaveLength(imageCount);
  });

  it("renders the Colosseum gallery and allows selecting an image", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/work/3d/colosseum"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByRole("button", { name: /show image/i })).toHaveLength(12);
    expect(screen.getByRole("button", { name: /show image 10: second floor architectural study/i }))
      .toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /show image 2:/i }));
    expect(screen.getByRole("img", { name: /main elevation/i })).toBeInTheDocument();
  });

  it("resets the selected image when navigating to another project", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/work/3d/atem-mini-pro"]}>
        <App />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /show image 3:/i }));
    expect(screen.getByRole("img", { name: /low-angle render/i })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /colosseum/i }));

    expect(screen.getByRole("img", { name: /general plan by levels/i })).toBeInTheDocument();
    expect(screen.getByText("1 / 12")).toBeInTheDocument();
  });

  it("does not zoom project images and keeps gallery navigation available", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/work/3d/colosseum"]}>
        <App />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("img", { name: /general plan by levels/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /enlarge image:/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByRole("img", { name: /main elevation/i })).toBeInTheDocument();
  });

  it("renders the jewelry concept board and supporting references", () => {
    render(
      <MemoryRouter initialEntries={["/work/3d/jewelry"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByRole("button", { name: /show image/i })).toHaveLength(4);
    expect(screen.getByAltText(/constelação floral concept board/i)).toBeInTheDocument();
  });

  it("includes the modal image in the Ice Cream Panda project gallery", () => {
    render(
      <MemoryRouter initialEntries={["/work/code/ice-cream-panda"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: /show image 2: ice cream panda project modal design/i }))
      .toBeInTheDocument();
  });

  it("renders a 404 page for invalid routes", () => {
    render(
      <MemoryRouter initialEntries={["/rota-inexistente"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /this page doesn't exist/i })).toBeInTheDocument();
  });
});

describe("responsive navigation controls", () => {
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
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toHaveClass("is-open");
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("navigation", { name: "Main navigation" })).not.toHaveClass("is-open");
  });

  it("closes the mobile navigation after selecting a destination", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(screen.getByRole("link", { name: "Work" }));

    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("route metadata", () => {
  it("sets a project-specific title, description, and canonical URL", () => {
    render(
      <MemoryRouter initialEntries={["/work/3d/atem-mini-pro"]}>
        <App />
      </MemoryRouter>
    );

    expect(document.title).toBe("ATEM Mini Pro — Luca Toniolo");
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      "content",
      expect.stringContaining("industrial form")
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

  it("marks unknown routes as non-indexable", () => {
    render(
      <MemoryRouter initialEntries={["/rota-inexistente"]}>
        <App />
      </MemoryRouter>
    );

    expect(document.title).toBe("Page Not Found — Luca Toniolo");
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
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));

    render(<Contact />);

    await user.type(screen.getByLabelText(/name/i), "Luca");
    await user.type(screen.getByLabelText(/email/i), "luca@example.com");
    await user.type(screen.getByLabelText(/message/i), "Hello, I would like to talk about a project.");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("status")).toHaveTextContent(/your message was sent successfully/i);
    expect(trackSpy.mock.calls).toEqual([["contact_submit"]]);
  });

  it("shows an error message when the request fails", async () => {
    const user = userEvent.setup();
    const trackSpy = vi.spyOn(tracker, "track");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")));

    render(<Contact />);

    await user.type(screen.getByLabelText(/name/i), "Luca");
    await user.type(screen.getByLabelText(/email/i), "luca@example.com");
    await user.type(screen.getByLabelText(/message/i), "This should fail");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/could not be sent/i);
    expect(trackSpy).not.toHaveBeenCalled();
  });

  it("shows an error when the server responds with a non-success status", async () => {
    const user = userEvent.setup();
    const trackSpy = vi.spyOn(tracker, "track");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    render(<Contact />);

    await user.type(screen.getByLabelText(/name/i), "Luca");
    await user.type(screen.getByLabelText(/email/i), "luca@example.com");
    await user.type(screen.getByLabelText(/message/i), "Please contact me.");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/could not be sent/i);
    expect(trackSpy).not.toHaveBeenCalled();
  });

  it("disables submission while the request is pending", async () => {
    const user = userEvent.setup();
    let resolveRequest;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { resolveRequest = resolve; })));
    render(<Contact />);

    await user.type(screen.getByLabelText(/name/i), "Luca");
    await user.type(screen.getByLabelText(/email/i), "luca@example.com");
    await user.type(screen.getByLabelText(/message/i), "Please contact me.");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();
    resolveRequest({ ok: true });
    expect(await screen.findByRole("status")).toHaveTextContent(/sent successfully/i);
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
  });

  it("uses native required and email validation before sending", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Contact />);
    const form = screen.getByRole("button", { name: /send message/i }).closest("form");

    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(form).not.toBeValid();
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/name/i), "Luca");
    await user.type(screen.getByLabelText(/email/i), "not-an-email");
    await user.type(screen.getByLabelText(/message/i), "Hello");
    expect(form).not.toBeValid();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("clears the form fields after a successful submission", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    render(<Contact />);

    await user.type(screen.getByLabelText(/name/i), "Luca");
    await user.type(screen.getByLabelText(/email/i), "luca@example.com");
    await user.type(screen.getByLabelText(/message/i), "Please contact me.");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue("");
    expect(screen.getByLabelText(/email/i)).toHaveValue("");
    expect(screen.getByLabelText(/message/i)).toHaveValue("");
    expect(screen.getByText("0 / 280")).toBeInTheDocument();
  });
});
