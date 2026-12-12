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
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
