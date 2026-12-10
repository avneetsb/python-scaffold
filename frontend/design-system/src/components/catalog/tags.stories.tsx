import type { Meta, StoryObj } from "@storybook/react";

import { Tags } from "./tags";

const meta = {
  title: "Catalog/Components/Tags",
  component: Tags,
  tags: ["autodocs"],
} satisfies Meta<typeof Tags>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
