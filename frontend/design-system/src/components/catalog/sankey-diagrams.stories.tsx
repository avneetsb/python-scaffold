import type { Meta, StoryObj } from "@storybook/react";

import { SankeyDiagrams } from "./sankey-diagrams";

const meta = {
  title: "Catalog/Data/Sankey diagrams",
  component: SankeyDiagrams,
  tags: ["autodocs"],
} satisfies Meta<typeof SankeyDiagrams>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
