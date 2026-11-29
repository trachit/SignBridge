import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Home } from "./pages/Home";

describe("landing page", () => {
  it("explains the current product scope and links to studio", () => {
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /communication should feel closer/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /explore the studio/i })).toHaveAttribute("href", "/studio");
    expect(screen.getByText(/not continuous translation/i)).toBeInTheDocument();
  });
});
