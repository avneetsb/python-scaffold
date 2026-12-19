import type { Meta, StoryObj } from "@storybook/react";

import { MegaMenus } from "../presets/mega-menus";

const meta = {
  title: "Catalog/Data/Mega menus",
  component: MegaMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof MegaMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Browse" },
};

export const Light: Story = {
  args: { label: "Browse" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Browse" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
