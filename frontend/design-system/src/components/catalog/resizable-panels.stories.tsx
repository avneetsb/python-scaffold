import type { Meta, StoryObj } from "@storybook/react";

import { ResizablePanels } from "./resizable-panels";

const meta = {
  title: "Catalog/Data/Resizable panels",
  component: ResizablePanels,
  tags: ["autodocs"],
} satisfies Meta<typeof ResizablePanels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { initial: 160, min: 150, max: 600, label: "Sidebar" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: { initial: 160, min: 150, max: 600, label: "Sidebar" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { initial: 160, min: 150, max: 600, label: "Sidebar" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
