import type { Meta, StoryObj } from "@storybook/react";

import { GhostButtons } from "./ghost-buttons";

const meta = {
  title: "Catalog/Components/Ghost buttons",
  component: GhostButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof GhostButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
