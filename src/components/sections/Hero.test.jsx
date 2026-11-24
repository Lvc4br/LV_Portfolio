import { act, render, screen } from "@testing-library/react";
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


  it("pauses and resumes autoplay when the reduced-motion preference changes", async () => {
    vi.useFakeTimers();
    let onPreferenceChange;
    const preference = {
      matches: false,
      addEventListener: (_event, callback) => { onPreferenceChange = callback; },
      removeEventListener: vi.fn(),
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
      onPreferenceChange({ matches: true });
      vi.advanceTimersByTime(14000);
    });
    expect(slides[1]).toHaveClass("is-active");

    preference.matches = false;
    await act(async () => {
      onPreferenceChange({ matches: false });
      vi.advanceTimersByTime(7000);
    });
    expect(slides[0]).toHaveClass("is-active");
  });

  it("communicates the portfolio's three core disciplines", () => {
    render(<Hero />);

    expect(screen.getByRole("heading", { name: /3d × code/i })).toBeInTheDocument();
    expect(screen.getByText("3D & visualization")).toBeInTheDocument();
    expect(screen.getByText("Front-end & UX")).toBeInTheDocument();
    expect(screen.getByText("Automation & code")).toBeInTheDocument();
  });

  it("provides clear paths to work, resume and LinkedIn", () => {
    render(<Hero />);

    expect(screen.getByRole("link", { name: /explore selected work/i })).toHaveAttribute("href", "#work");
    expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/luca-toniolo/"
    );
  });

  it("labels the section for assistive technology", () => {
    render(<Hero />);

    expect(screen.getByRole("region", { name: /3d × code/i })).toBeInTheDocument();
  });
});
