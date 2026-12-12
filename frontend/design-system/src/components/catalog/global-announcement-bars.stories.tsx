import type { Meta, StoryObj } from "@storybook/react";

import { GlobalAnnouncementBars } from "./global-announcement-bars";

const meta = {
  title: "Catalog/Data/Global announcement bars",
  component: GlobalAnnouncementBars,
  tags: ["autodocs"],
} satisfies Meta<typeof GlobalAnnouncementBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
