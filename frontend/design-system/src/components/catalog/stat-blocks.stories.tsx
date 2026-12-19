import type { Meta, StoryObj } from "@storybook/react";

import { StatBlocks } from "../presets/stat-blocks";

const meta = {
  title: "Catalog/Data/Stat blocks",
  component: StatBlocks,
  tags: ["autodocs"],
} satisfies Meta<typeof StatBlocks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Average response", value: 182.4, unit: "ms" },
};

export const Empty: Story = {
  args: { label: "Average response", value: null },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "The figure is unavailable." },
};

export const Light: Story = {
  args: { label: "Average response", value: 182.4, unit: "ms" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Average response", value: 182.4, unit: "ms" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
