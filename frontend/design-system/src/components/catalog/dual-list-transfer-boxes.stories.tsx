import type { Meta, StoryObj } from "@storybook/react";

import { DualListTransferBoxes } from "./dual-list-transfer-boxes";

const meta = {
  title: "Catalog/Data/Dual-list transfer boxes",
  component: DualListTransferBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof DualListTransferBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
