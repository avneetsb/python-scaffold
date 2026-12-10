import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalRules } from "./horizontal-rules";

const meta = {
  title: "Catalog/Components/Horizontal rules",
  component: HorizontalRules,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalRules>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
