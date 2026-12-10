import type { Meta, StoryObj } from "@storybook/react";

import { Spacers } from "./spacers";

const meta = {
  title: "Catalog/Components/Spacers",
  component: Spacers,
  tags: ["autodocs"],
} satisfies Meta<typeof Spacers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
