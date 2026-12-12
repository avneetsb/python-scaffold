import type { Meta, StoryObj } from "@storybook/react";

import { Cards } from "./cards";

const meta = {
  title: "Catalog/Data/Cards",
  component: Cards,
  tags: ["autodocs"],
} satisfies Meta<typeof Cards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
