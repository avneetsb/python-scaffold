import type { Meta, StoryObj } from "@storybook/react";

import { ProgressTrackers } from "./progress-trackers";

const meta = {
  title: "Catalog/Components/Progress trackers",
  component: ProgressTrackers,
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressTrackers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
