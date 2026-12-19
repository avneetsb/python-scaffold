import type { Meta, StoryObj } from "@storybook/react";

import { ActionMenus } from "../presets/action-menus";

const meta = {
  title: "Catalog/Data/Action menus",
  component: ActionMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "More actions" },
};

export const Light: Story = {
  args: { label: "More actions" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "More actions" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
