import type { Meta, StoryObj } from "@storybook/react";

import { SegmentedControls } from "./segmented-controls";

const meta = {
  title: "Catalog/Data/Segmented controls",
  component: SegmentedControls,
  tags: ["autodocs"],
} satisfies Meta<typeof SegmentedControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
