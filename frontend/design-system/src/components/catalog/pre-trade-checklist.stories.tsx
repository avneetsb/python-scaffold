import type { Meta, StoryObj } from "@storybook/react";

import { PreTradeChecklist } from "./pre-trade-checklist";

const meta = {
  title: "Catalog/Data/Pre-trade checklist",
  component: PreTradeChecklist,
  tags: ["autodocs"],
} satisfies Meta<typeof PreTradeChecklist>;

export default meta;

type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: {},
};
export const OverLimit: Story = {
  args: { quantity: 300 },
};
export const Empty: Story = {
  args: { items: [] },
};
export const Loading: Story = {
  args: { loading: true },
};
export const ErrorState: Story = {
  args: { error: "Limits unavailable" },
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
