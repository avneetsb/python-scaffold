import type { Meta, StoryObj } from "@storybook/react";

import { InlineAlertBanners } from "../presets/inline-alert-banners";

const meta = {
  title: "Catalog/Data/Inline alert banners",
  component: InlineAlertBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof InlineAlertBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Information: Story = {
  args: { severity: "info", message: "Your trial ends in three days." },
};

export const Danger: Story = {
  args: {
    severity: "danger",
    message: "Payment failed. Update your card to continue.",
    dismissible: true,
  },
};

export const Empty: Story = {
  args: { severity: "info", message: "" },
};

export const Light: Story = {
  args: { severity: "warning", message: "Quota reached for this month.", dismissible: true },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { severity: "warning", message: "Quota reached for this month.", dismissible: true },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
