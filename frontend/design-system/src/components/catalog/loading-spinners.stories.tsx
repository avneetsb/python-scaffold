import type { Meta, StoryObj } from "@storybook/react";

import { LoadingSpinners } from "./loading-spinners";

const meta = {
  title: "Catalog/Data/Loading spinners",
  component: LoadingSpinners,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadingSpinners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
