import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import Hero from "./Hero.jsx";

const motionMocks = vi.hoisted(() => ({
  reduced: false,
  desktop: true,
  set: vi.fn(),
  to: vi.fn(),
  revert: vi.fn(),
  timeline: vi.fn(),
  matchMedia: vi.fn(),
}));

vi.mock("gsap", () => {
  const media = {
    add: (_conditions, callback) => {
      callback({
        conditions: {
          motion: !motionMocks.reduced,
          reduced: motionMocks.reduced,
          desktop: motionMocks.desktop,
        },
      });
      return media;
    },
    revert: motionMocks.revert,
  };

  return {
    gsap: {
      registerPlugin: vi.fn(),
      matchMedia: motionMocks.matchMedia.mockReturnValue(media),
      set: motionMocks.set,
      timeline: motionMocks.timeline.mockReturnValue({ to: motionMocks.to }),
    },
  };
});

vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: {} }));
vi.mock("@gsap/react", async () => {
  const React = await import("react");
  return {
    useGSAP: (callback) => {
      const callbackRef = React.useRef(callback);
      callbackRef.current = callback;
      React.useEffect(() => callbackRef.current(), []);
    },
  };
});

beforeEach(() => {
  motionMocks.reduced = false;
  motionMocks.desktop = true;
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("home hero", () => {
  it("runs a sequential entry animation for the existing hero content", () => {
    render(<Hero />);

    expect(motionMocks.matchMedia).toHaveBeenCalledOnce();
    expect(motionMocks.set).toHaveBeenCalledWith(expect.any(Array), { autoAlpha: 0, y: 18 });
    expect(motionMocks.timeline).toHaveBeenCalledWith({ defaults: { ease: "power2.out" } });
    expect(motionMocks.to).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ autoAlpha: 1, y: 0, duration: 0.52, stagger: 0.085 }),
    );
  });

  it("uses a lighter entry motion on narrow screens", () => {
    motionMocks.desktop = false;
    render(<Hero />);

    expect(motionMocks.set).toHaveBeenCalledWith(expect.any(Array), { autoAlpha: 0, y: 10 });
    expect(motionMocks.to).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ duration: 0.36, stagger: 0.055 }),
    );
  });

  it("does not animate when reduced motion is preferred", () => {
    motionMocks.reduced = true;
    render(<Hero />);

    expect(motionMocks.set).not.toHaveBeenCalled();
    expect(motionMocks.timeline).not.toHaveBeenCalled();
  });

  it("reverts the GSAP media context when the hero unmounts", () => {
    const { unmount } = render(<Hero />);
    unmount();

    expect(motionMocks.revert).toHaveBeenCalledOnce();
  });

  it("keeps the showcase static until the visitor chooses another project", async () => {
    const { container } = render(<Hero />);
    const slides = container.querySelectorAll(".hero__slide");

    expect(slides).toHaveLength(5);
    expect(slides[0]).toHaveClass("is-active");
    expect(slides[1]).not.toHaveClass("is-active");
    expect(screen.getByRole("button", { name: /Mostrar projeto ATEM Mini Pro/i })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: /Mostrar projeto Planetary Scene/i }));

    expect(slides[0]).not.toHaveClass("is-active");
    expect(slides[1]).toHaveClass("is-active");
    expect(screen.getByRole("button", { name: /Mostrar projeto Planetary Scene/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Planetary Scene")).toBeInTheDocument();
  });

  it("does not react to pointer movement", () => {
    const { container } = render(<Hero />);
    const hero = container.querySelector(".hero");
    fireEvent.pointerMove(hero, { clientX: 900, clientY: 500 });
    expect(hero.style.getPropertyValue("--hero-depth-x")).toBe("");
    expect(hero.style.getPropertyValue("--hero-depth-y")).toBe("");
  });

  it("communicates the portfolio's three core disciplines", () => {
    render(<Hero />);

    expect(screen.getByRole("heading", { name: /3d × código/i })).toBeInTheDocument();
    expect(screen.getByText("3D e Technical Art")).toBeInTheDocument();
    expect(screen.getByText("Desenvolvimento de sistemas")).toBeInTheDocument();
    expect(screen.getByText("IA e automação")).toBeInTheDocument();
  });

  it("provides clear paths to work, currículo and LinkedIn", () => {
    render(<Hero />);

    expect(screen.getByRole("link", { name: /ver projetos selecionados/i })).toHaveAttribute("href", "#work");
    const resumeLink = screen.getByRole("link", { name: /currículo/i });
    expect(resumeLink).toHaveAttribute("href", expect.stringMatching(/curriculo$/));
    expect(resumeLink).not.toHaveAttribute("target");

    const linkedinLink = screen.getByRole("link", { name: /linkedin/i });
    expect(linkedinLink).toHaveAttribute("href", "https://www.linkedin.com/in/luca-toniolo/");
    expect(linkedinLink).toHaveAttribute("target", "_blank");
  });

  it("labels the section for assistive technology", () => {
    render(<Hero />);

    expect(screen.getByRole("region", { name: /3d × código/i })).toBeInTheDocument();
  });
});
