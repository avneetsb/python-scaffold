import type { Meta, StoryObj } from "@storybook/react";

import { Flowcharts } from "./flowcharts";

const meta = {
  title: "Catalog/Data/Flowcharts",
  component: Flowcharts,
  tags: ["autodocs"],
} satisfies Meta<typeof Flowcharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
