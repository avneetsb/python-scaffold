import type { Meta, StoryObj } from "@storybook/react";

import { RadialProgressRings } from "./radial-progress-rings";

const meta = {
  title: "Catalog/Data/Radial progress rings",
  component: RadialProgressRings,
  tags: ["autodocs"],
} satisfies Meta<typeof RadialProgressRings>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: 42, label: "Completion" },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
};

export const Light: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
