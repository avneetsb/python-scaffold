import type { Meta, StoryObj } from "@storybook/react";

import { Input } from "./primitives";

const meta = {
  title: "Primitives/Input",
  component: Input,
  tags: ["autodocs"],
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Email", placeholder: "you@example.com" },
};
export const Invalid: Story = {
  args: { label: "Email", invalid: true, defaultValue: "nope" },
};
export const Disabled: Story = { args: { label: "Email", disabled: true } };
