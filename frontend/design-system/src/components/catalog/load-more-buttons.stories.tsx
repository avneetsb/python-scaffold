import type { Meta, StoryObj } from "@storybook/react";

import { LoadMoreButtons } from "./load-more-buttons";

const meta = {
  title: "Catalog/Components/Load more buttons",
  component: LoadMoreButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadMoreButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
