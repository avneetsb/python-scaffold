import type { Meta, StoryObj } from "@storybook/react";

import { MaintenanceBanners } from "./maintenance-banners";

const meta = {
  title: "Catalog/Components/Maintenance banners",
  component: MaintenanceBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof MaintenanceBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
