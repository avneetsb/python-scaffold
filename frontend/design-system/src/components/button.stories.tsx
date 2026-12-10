import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "./primitives";

const meta = {
  title: "Primitives/Button",
  component: Button,
  tags: ["autodocs"],
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { children: "Primary" } };
export const Secondary: Story = { args: { children: "Secondary", variant: "secondary" } };
export const Ghost: Story = { args: { children: "Ghost", variant: "ghost" } };
export const Danger: Story = { args: { children: "Danger", variant: "danger" } };
export const Disabled: Story = { args: { children: "Disabled", disabled: true } };
