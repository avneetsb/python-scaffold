import type { Meta, StoryObj } from "@storybook/react";

import { TradeReviewCard } from "./trade-review-card";

const meta = {
  title: "Catalog/Data/Trade review card",
  component: TradeReviewCard,
  tags: ["autodocs"],
} satisfies Meta<typeof TradeReviewCard>;

export default meta;

type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: {},
};
export const Empty: Story = {
  args: { trades: [] },
};
export const Loading: Story = {
  args: { loading: true },
};
export const ErrorState: Story = {
  args: { error: "Trades unavailable" },
};
export const Disabled: Story = {
  args: { disabled: true },
};
export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
