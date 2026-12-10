import type { Meta, StoryObj } from "@storybook/react";

import { FlexboxContainers } from "./flexbox-containers";

const meta = {
  title: "Catalog/Components/Flexbox containers",
  component: FlexboxContainers,
  tags: ["autodocs"],
} satisfies Meta<typeof FlexboxContainers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
