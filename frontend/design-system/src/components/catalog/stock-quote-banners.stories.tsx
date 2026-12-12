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
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
