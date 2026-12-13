import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalTabs } from "./horizontal-tabs";

const meta = {
  title: "Catalog/Data/Horizontal tabs",
  component: HorizontalTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tabs: [
      { id: "overview", label: "Overview" },
      { id: "activity", label: "Activity" },
      { id: "settings", label: "Settings" },
    ],
    panels: {
      overview: "Totals for the last 30 days.",
      activity: "Recent changes to this account.",
      settings: "Notification and export preferences.",
    },
    defaultValue: "overview",
  },
};

export const Empty: Story = {
  args: { tabs: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
