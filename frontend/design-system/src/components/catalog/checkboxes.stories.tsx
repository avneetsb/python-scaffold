import type { Meta, StoryObj } from "@storybook/react";

import { Checkboxes } from "./checkboxes";

const meta = {
  title: "Catalog/Components/Checkboxes",
  component: Checkboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof Checkboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
