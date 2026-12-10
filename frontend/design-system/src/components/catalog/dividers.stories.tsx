import type { Meta, StoryObj } from "@storybook/react";

import { Dividers } from "./dividers";

const meta = {
  title: "Catalog/Components/Dividers",
  component: Dividers,
  tags: ["autodocs"],
} satisfies Meta<typeof Dividers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
