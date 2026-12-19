import type { Meta, StoryObj } from "@storybook/react";

import { Histograms } from "./histograms";

const meta = {
  title: "Catalog/Data/Histograms",
  component: Histograms,
  tags: ["autodocs"],
} satisfies Meta<typeof Histograms>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [1, 2, 2, 3, 8, 9] },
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
