import type { Meta, StoryObj } from "@storybook/react";

import { VerticalDividers } from "./vertical-dividers";

const meta = {
  title: "Catalog/Components/Vertical dividers",
  component: VerticalDividers,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalDividers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
