import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CodeToRealityStory from "./CodeToRealityStory.jsx";

describe("CodeToRealityStory", () => {
  afterEach(() => cleanup());

  it("presents the three process chapters without creating a second 3D viewer", () => {
    render(<CodeToRealityStory />);
    expect(screen.getByRole("heading", { name: "Do Código à Realidade." })).toBeInTheDocument();
    expect(screen.getByText(/01 \/ ESTRUTURA/)).toBeInTheDocument();
    expect(screen.getByText(/02 \/ MATÉRIA/)).toBeInTheDocument();
    expect(screen.getByText(/03 \/ INTERAÇÃO/)).toBeInTheDocument();
    expect(screen.queryByTestId("model-viewer")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ativar visualizador/i })).not.toBeInTheDocument();
  });
});
