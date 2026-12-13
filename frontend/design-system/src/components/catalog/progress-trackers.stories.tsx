import type { Meta, StoryObj } from "@storybook/react";

import { ProgressTrackers } from "./progress-trackers";

const meta = {
  title: "Catalog/Data/Progress trackers",
  component: ProgressTrackers,
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressTrackers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { steps: ["Order placed", "Packed", "Shipped", "Delivered"], current: 2 },
};

export const Empty: Story = {
  args: { steps: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
