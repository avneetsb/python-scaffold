import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Button, Input, Text } from "./primitives";
import { DsSurface } from "./surface";
import {
  ButtonGroup,
  CheckboxGroup,
  FloatingActionButton,
  IconButton,
  NumericStepper,
  RadioGroup,
  RangeSlider,
  SegmentedControl,
} from "./kernels/controls";

// Behaviour tests for the in-scope primitives and kernels that no preset test named directly.
// Each test changes an input and asserts the observable output changes with it.

describe("Button", () => {
  it("applies the variant and size classes from its props", () => {
    const { rerender } = render(
      <Button variant="primary" size="sm">
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.className).toContain("ds-button--primary");
    expect(button.className).toContain("ds-button--sm");
    rerender(
      <Button variant="danger" size="lg">
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" }).className).toContain("ds-button--danger");
    expect(screen.getByRole("button", { name: "Save" }).className).toContain("ds-button--lg");
  });

  it("fires onClick and does not fire when disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Input", () => {
  it("associates its label with the field and marks invalid input", () => {
    const { rerender } = render(<Input label="Email" />);
    const field = screen.getByLabelText("Email");
    expect(field).not.toHaveAttribute("aria-invalid", "true");
    rerender(<Input label="Email" invalid />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("passes typed input through to the DOM value", () => {
    render(<Input label="Name" />);
    const field = screen.getByLabelText("Name") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "Ada" } });
    expect(field.value).toBe("Ada");
  });
});

describe("Text", () => {
  it("renders the requested element and token classes", () => {
    const { container, rerender } = render(
      <Text as="h2" size="xl" weight="bold" tone="brand">
        Title
      </Text>,
    );
    const heading = container.querySelector("h2");
    expect(heading).not.toBeNull();
    expect(heading?.className).toContain("ds-text--xl");
    expect(heading?.className).toContain("ds-text--bold");
    expect(heading?.className).toContain("ds-text--brand");
    rerender(
      <Text size="xs" tone="danger">
        Title
      </Text>,
    );
    const paragraph = container.querySelector("p");
    expect(paragraph?.className).toContain("ds-text--xs");
    expect(paragraph?.className).toContain("ds-text--danger");
  });
});

describe("DsSurface", () => {
  it("renders its label as the title and reflects variant and disabled state", () => {
    const { container, rerender } = render(
      <DsSurface component="demo-card" label="Demo card" variant="primary">
        body
      </DsSurface>,
    );
    expect(screen.getByText("Demo card")).toBeInTheDocument();
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("primary");
    rerender(
      <DsSurface component="demo-card" label="Demo card" variant="primary" disabled>
        body
      </DsSurface>,
    );
    expect((container.firstElementChild as HTMLElement).className).toMatch(/disabled/);
  });
});

describe("CheckboxGroup", () => {
  const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta", defaultChecked: true },
  ];

  it("starts from defaultChecked and reports toggled values", () => {
    const onChange = vi.fn();
    render(<CheckboxGroup label="Letters" options={options} onChange={onChange} />);
    expect(screen.getByLabelText("Beta")).toBeChecked();
    expect(screen.getByLabelText("Alpha")).not.toBeChecked();
    fireEvent.click(screen.getByLabelText("Alpha"));
    expect(onChange).toHaveBeenLastCalledWith(["b", "a"]);
    fireEvent.click(screen.getByLabelText("Beta"));
    expect(onChange).toHaveBeenLastCalledWith(["a"]);
  });
});

describe("RadioGroup", () => {
  const options = [
    { value: "s", label: "Small" },
    { value: "l", label: "Large" },
  ];

  it("selects the clicked option and reports its value", () => {
    const onChange = vi.fn();
    render(
      <RadioGroup
        label="Size"
        name="size"
        options={options}
        defaultValue="s"
        onChange={onChange}
      />,
    );
    expect(screen.getByLabelText("Small")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Large"));
    expect(onChange).toHaveBeenLastCalledWith("l");
    expect(screen.getByLabelText("Large")).toBeChecked();
    expect(screen.getByLabelText("Small")).not.toBeChecked();
  });
});

describe("RangeSlider", () => {
  it("uses its default range and reports changed bounds", () => {
    const onChange = vi.fn();
    render(
      <RangeSlider
        label="Price"
        min={0}
        max={200}
        step={10}
        defaultValue={[20, 80]}
        onChange={onChange}
      />,
    );
    const [low, high] = screen.getAllByRole("slider") as [HTMLInputElement, HTMLInputElement];
    expect(screen.getAllByRole("slider")).toHaveLength(2);
    expect(low.value).toBe("20");
    expect(high.value).toBe("80");
    fireEvent.change(low, { target: { value: "50" } });
    expect(onChange).toHaveBeenLastCalledWith([50, 80]);
  });
});

describe("NumericStepper", () => {
  it("steps by the configured step and reports each new value", () => {
    const onChange = vi.fn();
    render(
      <NumericStepper label="Qty" defaultValue={4} min={0} max={10} step={2} onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "increase" }));
    expect(onChange).toHaveBeenLastCalledWith(6);
    fireEvent.click(screen.getByRole("button", { name: "decrease" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
  });

  it("clamps typed values to max and to min", () => {
    const onChange = vi.fn();
    render(
      <NumericStepper label="Qty" defaultValue={5} min={0} max={10} step={1} onChange={onChange} />,
    );
    const field = screen.getByRole("spinbutton", { name: "Qty" });
    fireEvent.change(field, { target: { value: "50" } });
    expect(onChange).toHaveBeenLastCalledWith(10);
    fireEvent.change(field, { target: { value: "-7" } });
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

describe("SegmentedControl", () => {
  it("selects the clicked segment and reports its value", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="View"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
        ]}
        defaultValue="day"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Week" }));
    expect(onChange).toHaveBeenLastCalledWith("week");
    expect(screen.getByRole("radio", { name: "Week" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute("aria-checked", "false");
  });
});

describe("ButtonGroup", () => {
  it("exposes a labelled group that contains its buttons", () => {
    render(
      <ButtonGroup label="Alignment">
        <button type="button">Left</button>
        <button type="button">Right</button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Alignment" });
    expect(group).toContainElement(screen.getByRole("button", { name: "Left" }));
    expect(group).toContainElement(screen.getByRole("button", { name: "Right" }));
  });
});

describe("IconButton", () => {
  it("uses its label as the accessible name and fires onClick", () => {
    const onClick = vi.fn();
    render(<IconButton label="Delete item" onClick={onClick} icon="x" />);
    fireEvent.click(screen.getByRole("button", { name: "Delete item" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("FloatingActionButton", () => {
  it("uses its label as the accessible name and respects disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(<FloatingActionButton label="Create" onClick={onClick} icon="+" />);
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<FloatingActionButton label="Create" onClick={onClick} icon="+" disabled />);
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
