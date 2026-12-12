import type { Meta, StoryObj } from "@storybook/react";

import { LoadMoreButtons } from "./load-more-buttons";

const meta = {
  title: "Catalog/Data/Load more buttons",
  component: LoadMoreButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadMoreButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
