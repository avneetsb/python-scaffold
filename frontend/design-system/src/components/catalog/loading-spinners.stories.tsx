import type { Meta, StoryObj } from "@storybook/react";

import { LoadingSpinners } from "./loading-spinners";

const meta = {
  title: "Catalog/Components/Loading spinners",
  component: LoadingSpinners,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadingSpinners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
