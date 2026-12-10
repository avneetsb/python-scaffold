import type { Meta, StoryObj } from "@storybook/react";

import { Cards } from "./cards";

const meta = {
  title: "Catalog/Components/Cards",
  component: Cards,
  tags: ["autodocs"],
} satisfies Meta<typeof Cards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
