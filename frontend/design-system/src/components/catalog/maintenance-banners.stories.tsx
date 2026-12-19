import type { Meta, StoryObj } from "@storybook/react";

import { MaintenanceBanners } from "../presets/maintenance-banners";

const meta = {
  title: "Catalog/Data/Maintenance banners",
  component: MaintenanceBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof MaintenanceBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InWindow: Story = {
  args: { now: 150, start: 100, end: 200 },
};

export const OutsideWindow: Story = {
  args: { now: 50, start: 100, end: 200 },
};

export const Light: Story = {
  args: { now: 150, start: 100, end: 200 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { now: 150, start: 100, end: 200 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
