import type { Meta, StoryObj } from "@storybook/react";

import { HeroBanners } from "./hero-banners";

const meta = {
  title: "Catalog/Components/Hero banners",
  component: HeroBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof HeroBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
