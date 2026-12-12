import type { Meta, StoryObj } from "@storybook/react";

import { VerticalDividers } from "./vertical-dividers";

const meta = {
  title: "Catalog/Data/Vertical dividers",
  component: VerticalDividers,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalDividers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
