import type { Meta, StoryObj } from "@storybook/react";

import { BottomNavigationBars } from "./bottom-navigation-bars";

const meta = {
  title: "Catalog/Data/Bottom navigation bars",
  component: BottomNavigationBars,
  tags: ["autodocs"],
} satisfies Meta<typeof BottomNavigationBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      { id: "feed", label: "Feed" },
      { id: "search", label: "Search" },
      { id: "profile", label: "Profile" },
    ],
    defaultActive: "search",
  },
};

export const Empty: Story = {
  args: { items: [] },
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
