import type { Meta, StoryObj } from "@storybook/react";

import { Modals } from "./modals";

const meta = {
  title: "Catalog/Components/Modals",
  component: Modals,
  tags: ["autodocs"],
} satisfies Meta<typeof Modals>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
