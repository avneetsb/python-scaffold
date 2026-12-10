import type { Meta, StoryObj } from "@storybook/react";

import { BottomSheets } from "./bottom-sheets";

const meta = {
  title: "Catalog/Components/Bottom sheets",
  component: BottomSheets,
  tags: ["autodocs"],
} satisfies Meta<typeof BottomSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
