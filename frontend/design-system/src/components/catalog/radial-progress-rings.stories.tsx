import type { Meta, StoryObj } from "@storybook/react";

import { RadialProgressRings } from "./radial-progress-rings";

const meta = {
  title: "Catalog/Components/Radial progress rings",
  component: RadialProgressRings,
  tags: ["autodocs"],
} satisfies Meta<typeof RadialProgressRings>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
