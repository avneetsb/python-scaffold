import type { Meta, StoryObj } from "@storybook/react";

import { SegmentedControls } from "./segmented-controls";

const meta = {
  title: "Catalog/Components/Segmented controls",
  component: SegmentedControls,
  tags: ["autodocs"],
} satisfies Meta<typeof SegmentedControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
