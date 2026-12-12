import type { Meta, StoryObj } from "@storybook/react";

import { GhostButtons } from "./ghost-buttons";

const meta = {
  title: "Catalog/Data/Ghost buttons",
  component: GhostButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof GhostButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
