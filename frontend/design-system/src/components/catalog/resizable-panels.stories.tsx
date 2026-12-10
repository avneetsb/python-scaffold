import type { Meta, StoryObj } from "@storybook/react";

import { ResizablePanels } from "./resizable-panels";

const meta = {
  title: "Catalog/Components/Resizable panels",
  component: ResizablePanels,
  tags: ["autodocs"],
} satisfies Meta<typeof ResizablePanels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
