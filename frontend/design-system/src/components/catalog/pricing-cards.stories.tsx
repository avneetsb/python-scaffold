import type { Meta, StoryObj } from "@storybook/react";

import { PricingCards } from "./pricing-cards";

const meta = {
  title: "Catalog/Data/Pricing cards",
  component: PricingCards,
  tags: ["autodocs"],
} satisfies Meta<typeof PricingCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
