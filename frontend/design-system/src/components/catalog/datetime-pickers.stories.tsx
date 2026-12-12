import type { Meta, StoryObj } from "@storybook/react";

import { DatetimePickers } from "./datetime-pickers";

const meta = {
  title: "Catalog/Data/Datetime pickers",
  component: DatetimePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DatetimePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
