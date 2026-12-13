import type { Meta, StoryObj } from "@storybook/react";

import { HamburgerMenus } from "./hamburger-menus";

const meta = {
  title: "Catalog/Data/Hamburger menus",
  component: HamburgerMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof HamburgerMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Home", "About", "Contact"] },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Loading: Story = {
  args: { items: [], loading: true },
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
