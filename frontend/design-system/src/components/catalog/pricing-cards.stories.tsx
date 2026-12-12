import type { Meta, StoryObj } from "@storybook/react";

import { PricingCards } from "../presets/pricing-cards";

const meta = {
  title: "Catalog/Data/Pricing cards",
  component: PricingCards,
  tags: ["autodocs"],
} satisfies Meta<typeof PricingCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { plan: "Team", priceCents: 4000, discountPercent: 10 },
};

export const Disabled: Story = {
  args: { plan: "Team", priceCents: 4000, discountPercent: 0, disabled: true },
};

export const Loading: Story = {
  args: { plan: "Team", loading: true },
};

export const Error: Story = {
  args: { plan: "Team", error: "The price is unavailable." },
};

export const Light: Story = {
  args: { plan: "Team", priceCents: 4000, discountPercent: 10 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { plan: "Team", priceCents: 4000, discountPercent: 10 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
