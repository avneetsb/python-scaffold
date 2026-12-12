import type { Meta, StoryObj } from "@storybook/react";

import { ExpandablePanels } from "./expandable-panels";

const meta = {
  title: "Catalog/Data/Expandable panels",
  component: ExpandablePanels,
  tags: ["autodocs"],
} satisfies Meta<typeof ExpandablePanels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
