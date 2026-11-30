import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageSelection } from "./LanguageSelection";

afterEach(cleanup);

describe("language selection", () => {
  it("shows independent identities and availability", () => {
    render(
      <LanguageSelection
        value="ASL"
        aslAvailable={false}
        backendConnected={true}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("radio", { name: /american sign language/i })).toBeChecked();
    expect(screen.getByText("Model unavailable")).toBeInTheDocument();
    expect(screen.getByText("Recognition unavailable")).toBeInTheDocument();
  });

  it("calls onChange when JSL is selected", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <LanguageSelection
        value="ASL"
        aslAvailable={true}
        backendConnected={true}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole("radio", { name: /japanese sign language/i }));
    expect(onChange).toHaveBeenCalledWith("JSL");
  });
});
