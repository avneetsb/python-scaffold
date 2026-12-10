import type { Meta, StoryObj } from "@storybook/react";

import { Tooltips } from "./tooltips";

const meta = {
  title: "Catalog/Components/Tooltips",
  component: Tooltips,
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
