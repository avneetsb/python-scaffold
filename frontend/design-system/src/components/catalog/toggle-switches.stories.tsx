import type { Meta, StoryObj } from "@storybook/react";

import { ToggleSwitches } from "./toggle-switches";

const meta = {
  title: "Catalog/Components/Toggle switches",
  component: ToggleSwitches,
  tags: ["autodocs"],
} satisfies Meta<typeof ToggleSwitches>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
