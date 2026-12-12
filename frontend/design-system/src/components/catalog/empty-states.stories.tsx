import type { Meta, StoryObj } from "@storybook/react";

import { EmptyStates } from "./empty-states";

const meta = {
  title: "Catalog/Data/Empty states",
  component: EmptyStates,
  tags: ["autodocs"],
} satisfies Meta<typeof EmptyStates>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
