import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleNavigationRails } from "../presets/collapsible-navigation-rails";

const meta = {
  title: "Catalog/Data/Collapsible navigation rails",
  component: CollapsibleNavigationRails,
  tags: ["autodocs"],
} satisfies Meta<typeof CollapsibleNavigationRails>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Collapsed: Story = {
  args: { defaultCollapsed: true },
};

export const Expanded: Story = {
  args: { defaultCollapsed: false },
};

export const Light: Story = {
  args: { defaultCollapsed: true },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { defaultCollapsed: true },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
