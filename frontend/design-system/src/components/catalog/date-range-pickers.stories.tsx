import type { Meta, StoryObj } from "@storybook/react";

import { DateRangePickers } from "./date-range-pickers";

const meta = {
  title: "Catalog/Data/Date-range pickers",
  component: DateRangePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DateRangePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
