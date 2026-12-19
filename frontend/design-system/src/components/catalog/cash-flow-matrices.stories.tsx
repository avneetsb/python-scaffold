import type { Meta, StoryObj } from "@storybook/react";

import { CashFlowMatrices } from "./cash-flow-matrices";

const meta = {
  title: "Catalog/Data/Cash flow matrices",
  component: CashFlowMatrices,
  tags: ["autodocs"],
} satisfies Meta<typeof CashFlowMatrices>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { periods: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
