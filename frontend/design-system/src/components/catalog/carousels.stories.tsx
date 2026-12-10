import type { Meta, StoryObj } from "@storybook/react";

import { Carousels } from "./carousels";

const meta = {
  title: "Catalog/Components/Carousels",
  component: Carousels,
  tags: ["autodocs"],
} satisfies Meta<typeof Carousels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
