import type { Meta, StoryObj } from "@storybook/react";

import { ColorPickers } from "./color-pickers";

const meta = {
  title: "Catalog/Data/Color pickers",
  component: ColorPickers,
  tags: ["autodocs"],
} satisfies Meta<typeof ColorPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
