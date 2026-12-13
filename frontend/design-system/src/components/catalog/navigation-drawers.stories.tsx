import type { Meta, StoryObj } from "@storybook/react";

import { NavigationDrawers } from "./navigation-drawers";

const meta = {
  title: "Catalog/Data/Navigation drawers",
  component: NavigationDrawers,
  tags: ["autodocs"],
} satisfies Meta<typeof NavigationDrawers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Overview", "Reports", "Billing"] },
};

export const Empty: Story = {
  args: { items: [], defaultOpen: true },
};

export const Loading: Story = {
  args: { loading: true, defaultOpen: true },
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
