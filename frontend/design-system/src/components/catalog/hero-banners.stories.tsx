import type { Meta, StoryObj } from "@storybook/react";

import { HeroBanners } from "./hero-banners";

const meta = {
  title: "Catalog/Data/Hero banners",
  component: HeroBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof HeroBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
