import type { Meta, StoryObj } from "@storybook/react";

import { ActivityFeeds } from "./activity-feeds";

const meta = {
  title: "Catalog/Data/Activity feeds",
  component: ActivityFeeds,
  tags: ["autodocs"],
} satisfies Meta<typeof ActivityFeeds>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
