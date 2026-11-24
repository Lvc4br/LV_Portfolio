import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import Hero from "./Hero.jsx";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("home hero", () => {

  it("automatically changes the decorative hero image every seven seconds", async () => {
    vi.useFakeTimers();
    const { container } = render(<Hero />);
    const slides = container.querySelectorAll(".hero__slide");

    expect(slides).toHaveLength(2);
    expect(slides[0]).toHaveClass("is-active");
    expect(slides[1]).not.toHaveClass("is-active");

    await act(async () => {
      vi.advanceTimersByTime(7000);
    });

    expect(slides[0]).not.toHaveClass("is-active");
    expect(slides[1]).toHaveClass("is-active");

  });


  it("pauses and currículos autoplay when the reduced-motion preference changes", async () => {
    vi.useFakeTimers();
    const listeners = new Set();
    const preference = {
      matches: false,
      addEventListener: (_event, callback) => listeners.add(callback),
      removeEventListener: (_event, callback) => listeners.delete(callback),
    };
    const changePreference = (matches) => {
      preference.matches = matches;
      listeners.forEach((callback) => callback({ matches }));
    };
    vi.stubGlobal("matchMedia", vi.fn(() => preference));

    const { container } = render(<Hero />);
    const slides = container.querySelectorAll(".hero__slide");

    await act(async () => {
      vi.advanceTimersByTime(7000);
    });
    expect(slides[1]).toHaveClass("is-active");

    preference.matches = true;
    await act(async () => {
      changePreference(true);
      vi.advanceTimersByTime(14000);
    });
    expect(slides[1]).toHaveClass("is-active");

    preference.matches = false;
    await act(async () => {
      changePreference(false);
      vi.advanceTimersByTime(7000);
    });
    expect(slides[0]).toHaveClass("is-active");
  });

  it("disables and restores parallax when the reduced-motion preference changes", () => {
    const listeners = new Set();
    const preference = {
      matches: false,
      addEventListener: (_event, callback) => listeners.add(callback),
      removeEventListener: (_event, callback) => listeners.delete(callback),
    };
    vi.stubGlobal("matchMedia", vi.fn(() => preference));
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback();
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    render(<Hero />);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 100 });
    fireEvent.scroll(window);
    expect(document.documentElement.style.getPropertyValue("--hero-parallax-y")).toBe("16px");

    act(() => {
      preference.matches = true;
      listeners.forEach((callback) => callback({ matches: true }));
    });
    expect(document.documentElement.style.getPropertyValue("--hero-parallax-y")).toBe("");

    act(() => {
      preference.matches = false;
      listeners.forEach((callback) => callback({ matches: false }));
    });
    fireEvent.scroll(window);
    expect(document.documentElement.style.getPropertyValue("--hero-parallax-y")).toBe("16px");
  });

  it("communicates the portfolio's three core disciplines", () => {
    render(<Hero />);

    expect(screen.getByRole("heading", { name: /3d × código/i })).toBeInTheDocument();
    expect(screen.getByText("3D e visualização")).toBeInTheDocument();
    expect(screen.getByText("Front-end e UX")).toBeInTheDocument();
    expect(screen.getByText("Automação e programação")).toBeInTheDocument();
  });

  it("provides clear paths to work, currículo and LinkedIn", () => {
    render(<Hero />);

    expect(screen.getByRole("link", { name: /ver projetos selecionados/i })).toHaveAttribute("href", "#work");
    expect(screen.getByRole("link", { name: /currículo/i })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/luca-toniolo/"
    );
  });

  it("labels the section for assistive technology", () => {
    render(<Hero />);

    expect(screen.getByRole("region", { name: /3d × código/i })).toBeInTheDocument();
  });
});
