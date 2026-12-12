import type { Meta, StoryObj } from "@storybook/react";

import { TopNavigationBars } from "../presets/top-navigation-bars";

const meta = {
  title: "Catalog/Data/Top navigation bars",
  component: TopNavigationBars,
  tags: ["autodocs"],
} satisfies Meta<typeof TopNavigationBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Primary" },
};

export const Empty: Story = {
  args: { label: "Primary", items: [] },
};

export const Light: Story = {
  args: { label: "Primary" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Primary" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
