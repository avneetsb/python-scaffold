import type { Meta, StoryObj } from "@storybook/react";

import { MAEMFEScatter } from "./mae-mfe-scatter";

const meta = {
  title: "Catalog/Data/MAE MFE scatter",
  component: MAEMFEScatter,
  tags: ["autodocs"],
} satisfies Meta<typeof MAEMFEScatter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    trades: [
      { maeMinor: 5000, mfeMinor: 20000, netPnlMinor: 15000 },
      { maeMinor: 10000, mfeMinor: 3000, netPnlMinor: -8000 },
      { maeMinor: 2000, mfeMinor: 9000, netPnlMinor: 6000 },
    ],
    currency: "USD",
  },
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
