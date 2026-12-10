import type { Meta, StoryObj } from "@storybook/react";

import { Accordions } from "./accordions";

const meta = {
  title: "Catalog/Components/Accordions",
  component: Accordions,
  tags: ["autodocs"],
} satisfies Meta<typeof Accordions>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
