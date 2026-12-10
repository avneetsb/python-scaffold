import type { Meta, StoryObj } from "@storybook/react";

import { PricingCards } from "./pricing-cards";

const meta = {
  title: "Catalog/Components/Pricing cards",
  component: PricingCards,
  tags: ["autodocs"],
} satisfies Meta<typeof PricingCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
