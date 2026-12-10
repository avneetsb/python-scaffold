import type { Meta, StoryObj } from "@storybook/react";

import { SplitButtons } from "./split-buttons";

const meta = {
  title: "Catalog/Components/Split buttons",
  component: SplitButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof SplitButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
