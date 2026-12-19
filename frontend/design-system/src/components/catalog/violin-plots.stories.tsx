import type { Meta, StoryObj } from "@storybook/react";

import { ViolinPlots } from "./violin-plots";

const meta = {
  title: "Catalog/Data/Violin plots",
  component: ViolinPlots,
  tags: ["autodocs"],
} satisfies Meta<typeof ViolinPlots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6, 2, 7], labels: ["Latency"] },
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
