import type { Meta, StoryObj } from "@storybook/react";

import { MarketWatchList } from "./market-watch-list";

const meta = {
  title: "Catalog/Data/Market watch list",
  component: MarketWatchList,
  tags: ["autodocs"],
} satisfies Meta<typeof MarketWatchList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { symbols: [] },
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
