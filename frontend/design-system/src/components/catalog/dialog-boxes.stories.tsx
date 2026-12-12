import type { Meta, StoryObj } from "@storybook/react";

import { DialogBoxes } from "./dialog-boxes";

const meta = {
  title: "Catalog/Data/Dialog boxes",
  component: DialogBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof DialogBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
