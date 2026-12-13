import type { Meta, StoryObj } from "@storybook/react";

import { AccountRunningBalanceRegister } from "./account-running-balance-register";

const meta = {
  title: "Catalog/Data/Account running-balance register",
  component: AccountRunningBalanceRegister,
  tags: ["autodocs"],
} satisfies Meta<typeof AccountRunningBalanceRegister>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { lines: [] },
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
