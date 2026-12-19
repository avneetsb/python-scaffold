import type { Meta, StoryObj } from "@storybook/react";

import { ScrollableTabs } from "./scrollable-tabs";

const meta = {
  title: "Catalog/Data/Scrollable tabs",
  component: ScrollableTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollableTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const MANY_TABS = Array.from({ length: 12 }, (_, i) => ({
  id: `report-${i + 1}`,
  label: `Report ${i + 1}`,
}));

export const Default: Story = {
  args: { tabs: MANY_TABS, defaultValue: "report-7" },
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
