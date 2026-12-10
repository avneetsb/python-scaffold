import type { Meta, StoryObj } from "@storybook/react";

import { GlobalAnnouncementBars } from "./global-announcement-bars";

const meta = {
  title: "Catalog/Components/Global announcement bars",
  component: GlobalAnnouncementBars,
  tags: ["autodocs"],
} satisfies Meta<typeof GlobalAnnouncementBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
