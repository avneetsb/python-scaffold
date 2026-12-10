import type { Meta, StoryObj } from "@storybook/react";

import { SplitPanes } from "./split-panes";

const meta = {
  title: "Catalog/Components/Split panes",
  component: SplitPanes,
  tags: ["autodocs"],
} satisfies Meta<typeof SplitPanes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
