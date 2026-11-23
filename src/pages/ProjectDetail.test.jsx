import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ProjectDetail from "./ProjectDetail.jsx";

function renderProject(path = "/work/3d/atem-mini-pro") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/work/3d/:id" element={<ProjectDetail area="3d" />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("project detail case study", () => {
  it("prioritizes the project preview and exposes its image gallery", () => {
    renderProject();

    expect(screen.getByRole("heading", { name: "ATEM Mini Pro" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Project visual preview" })).toBeInTheDocument();
    expect(screen.getByRole("img", {
      name: "Three-quarter render of an ATEM Mini Pro video switcher",
    })).toBeInTheDocument();
    expect(screen.getByText("05 VIEWS")).toBeInTheDocument();
  });

  it("changes the selected image with accessible gallery controls", async () => {
    const user = userEvent.setup();
    renderProject();

    await user.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByRole("img", {
      name: "Alternative angled render of the ATEM Mini Pro",
    })).toBeInTheDocument();
    expect(screen.getByText("2 / 5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByRole("img", {
      name: "Three-quarter render of an ATEM Mini Pro video switcher",
    })).toBeInTheDocument();
  });

  it("keeps the process and return navigation available", () => {
    renderProject();

    expect(screen.getByRole("region", {
      name: "Project process and decisions",
    })).toBeInTheDocument();
    expect(screen.getByRole("heading", {
      name: "Process, decisions and outcome.",
    })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /all 3d work/i })).toHaveAttribute("href", "/work/3d");
  });
});
