import type { Meta, StoryObj } from "@storybook/react";

import { InlineAlertBanners } from "./inline-alert-banners";

const meta = {
  title: "Catalog/Data/Inline alert banners",
  component: InlineAlertBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof InlineAlertBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
