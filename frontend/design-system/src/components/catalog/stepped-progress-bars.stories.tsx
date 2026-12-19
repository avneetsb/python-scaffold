import type { Meta, StoryObj } from "@storybook/react";

import { SteppedProgressBars } from "../presets/stepped-progress-bars";

const meta = {
  title: "Catalog/Data/Stepped progress bars",
  component: SteppedProgressBars,
  tags: ["autodocs"],
} satisfies Meta<typeof SteppedProgressBars>;

export default meta;

type Story = StoryObj<typeof meta>;

const STEPS = ["Account", "Address", "Payment", "Review"];

export const Partway: Story = {
  args: { steps: STEPS, done: 2, label: "Checkout progress" },
};

export const Start: Story = {
  args: { steps: STEPS, done: 0, label: "Checkout progress" },
};

export const NoSteps: Story = {
  args: { steps: [], done: 0, label: "Checkout progress" },
};

export const Light: Story = {
  args: { steps: STEPS, done: 2, label: "Checkout progress" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { steps: STEPS, done: 2, label: "Checkout progress" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
