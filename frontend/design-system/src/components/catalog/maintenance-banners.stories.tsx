import type { Meta, StoryObj } from "@storybook/react";

import { MaintenanceBanners } from "./maintenance-banners";

const meta = {
  title: "Catalog/Data/Maintenance banners",
  component: MaintenanceBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof MaintenanceBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
