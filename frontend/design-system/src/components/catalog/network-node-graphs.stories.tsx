import type { Meta, StoryObj } from "@storybook/react";

import { NetworkNodeGraphs } from "./network-node-graphs";

const meta = {
  title: "Catalog/Data/Network/Node graphs",
  component: NetworkNodeGraphs,
  tags: ["autodocs"],
} satisfies Meta<typeof NetworkNodeGraphs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
