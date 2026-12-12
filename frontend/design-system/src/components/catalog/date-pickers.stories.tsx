import type { Meta, StoryObj } from "@storybook/react";

import { DatePickers } from "./date-pickers";

const meta = {
  title: "Catalog/Data/Date pickers",
  component: DatePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DatePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
