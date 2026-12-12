import type { Meta, StoryObj } from "@storybook/react";

import { ComboBoxes } from "./combo-boxes";

const meta = {
  title: "Catalog/Data/Combo boxes",
  component: ComboBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof ComboBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
