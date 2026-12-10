import type { Meta, StoryObj } from "@storybook/react";

import { IconButtons } from "./icon-buttons";

const meta = {
  title: "Catalog/Components/Icon buttons",
  component: IconButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof IconButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
