import type { Meta, StoryObj } from "@storybook/react";

import { StockQuoteBanners } from "./stock-quote-banners";

const meta = {
  title: "Catalog/Data/Stock quote banners",
  component: StockQuoteBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof StockQuoteBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { symbol: "ACME", price: 102.5, previousClose: 100 },
};

export const Down: Story = {
  args: { symbol: "GLOBEX", price: 90.25, previousClose: 100 },
};

export const NoPreviousClose: Story = {
  args: { symbol: "NEW", price: 12, previousClose: 0 },
};

export const Loading: Story = {
  args: { symbol: "ACME", loading: true },
};

export const ErrorState: Story = {
  args: { symbol: "ACME", error: "Quote unavailable" },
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
