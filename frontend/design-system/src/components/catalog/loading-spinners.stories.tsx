import type { Meta, StoryObj } from "@storybook/react";

import { LoadingSpinners } from "../presets/loading-spinners";

const meta = {
  title: "Catalog/Data/Loading spinners",
  component: LoadingSpinners,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadingSpinners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Busy: Story = {
  args: { busy: true, label: "Loading" },
};

export const Saving: Story = {
  args: { busy: true, label: "Saving" },
};

export const Idle: Story = {
  args: { busy: false, label: "Loading" },
};

export const Light: Story = {
  args: { busy: true, label: "Loading" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { busy: true, label: "Loading" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
