import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("<App />", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it("adds a task and updates the remaining count", () => {
    render(<App />);
    expect(screen.getByText("No tasks yet. Add your first one above.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("New task"), {
      target: { value: "Ship the environment" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Ship the environment")).toBeInTheDocument();
    expect(screen.getByTestId("remaining")).toHaveTextContent("1 remaining");
  });

  it("toggles and deletes tasks", () => {
    render(<App />);
    const input = screen.getByLabelText("New task");
    fireEvent.change(input, { target: { value: "Toggle me" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    const item = screen.getByText("Toggle me").closest("li")!;
    fireEvent.click(within(item).getByRole("checkbox"));
    expect(screen.getByTestId("remaining")).toHaveTextContent("0 remaining");

    fireEvent.click(within(item).getByRole("button", { name: /delete/i }));
    expect(screen.queryByText("Toggle me")).not.toBeInTheDocument();
  });
});
