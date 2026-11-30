import { Button } from "@/components/ui/button";
import { fireEvent, render, screen } from "@testing-library/react";

describe("Button Component - TDD Approach", () => {
  it("Should render a button with text", () => {
    render(<Button>Click Me</Button>);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent("Click Me");
  });

  it("Should call the onClick function when the button is clicked", () => {
    const onClick = jest.fn(); // Define a mock onclick function
    render(<Button onClick={onClick}>Click Me</Button>);

    const button = screen.getByText("Click Me"); // Get the button element by text

    fireEvent.click(button);

    expect(onClick).toHaveBeenCalled();
  });

  it("Should render the button with the correct variant", () => {
    render(<Button variant="destructive">Click Me</Button>);

    expect(screen.getByText("Click Me")).toHaveClass("bg-destructive/10");
  });

  it("Should render the button with the correct disabled state", () => {
    render(<Button disabled>Click Me</Button>);

    expect(screen.getByText("Click Me")).toHaveAttribute("disabled");
  });
});
