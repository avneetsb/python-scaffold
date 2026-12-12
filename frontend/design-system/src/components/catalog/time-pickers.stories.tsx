import type { Meta, StoryObj } from "@storybook/react";

import { TimePickers } from "./time-pickers";

const meta = {
  title: "Catalog/Data/Time pickers",
  component: TimePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof TimePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
