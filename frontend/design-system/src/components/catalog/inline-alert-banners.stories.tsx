import type { Meta, StoryObj } from "@storybook/react";

import { InlineAlertBanners } from "./inline-alert-banners";

const meta = {
  title: "Catalog/Components/Inline alert banners",
  component: InlineAlertBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof InlineAlertBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
