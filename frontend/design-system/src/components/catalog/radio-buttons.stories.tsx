import type { Meta, StoryObj } from "@storybook/react";

import { RadioButtons } from "./radio-buttons";

const meta = {
  title: "Catalog/Components/Radio buttons",
  component: RadioButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
