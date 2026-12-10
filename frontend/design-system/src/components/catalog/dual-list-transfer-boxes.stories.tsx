import type { Meta, StoryObj } from "@storybook/react";

import { DualListTransferBoxes } from "./dual-list-transfer-boxes";

const meta = {
  title: "Catalog/Components/Dual-list transfer boxes",
  component: DualListTransferBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof DualListTransferBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
