import type { Meta, StoryObj } from "@storybook/react";

import { GlobalAnnouncementBars } from "../presets/global-announcement-bars";

const meta = {
  title: "Catalog/Data/Global announcement bars",
  component: GlobalAnnouncementBars,
  tags: ["autodocs"],
} satisfies Meta<typeof GlobalAnnouncementBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { message: "New release: version 2 is live." },
};

export const Empty: Story = {
  args: { message: "" },
};

export const Light: Story = {
  args: { message: "New release: version 2 is live." },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { message: "New release: version 2 is live." },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
