import type { Meta, StoryObj } from "@storybook/react";

import { CalloutBoxes } from "./callout-boxes";

const meta = {
  title: "Catalog/Components/Callout boxes",
  component: CalloutBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof CalloutBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
