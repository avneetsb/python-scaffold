import type { Meta, StoryObj } from "@storybook/react";

import { ToggleButtons } from "./toggle-buttons";

const meta = {
  title: "Catalog/Components/Toggle buttons",
  component: ToggleButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof ToggleButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
