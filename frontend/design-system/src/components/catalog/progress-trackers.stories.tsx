import type { Meta, StoryObj } from "@storybook/react";

import { ProgressTrackers } from "./progress-trackers";

const meta = {
  title: "Catalog/Data/Progress trackers",
  component: ProgressTrackers,
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressTrackers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
