import type { Meta, StoryObj } from "@storybook/react";

import { BoxPlots } from "./box-plots";

const meta = {
  title: "Catalog/Data/Box plots",
  component: BoxPlots,
  tags: ["autodocs"],
} satisfies Meta<typeof BoxPlots>;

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
