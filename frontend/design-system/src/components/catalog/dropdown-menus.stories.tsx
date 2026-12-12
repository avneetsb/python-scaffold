import type { Meta, StoryObj } from "@storybook/react";

import { DropdownMenus } from "../presets/dropdown-menus";

const meta = {
  title: "Catalog/Data/Dropdown menus",
  component: DropdownMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof DropdownMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Actions", items: ["Rename", "Duplicate", "Delete"] },
};

export const Light: Story = {
  args: { label: "Actions", items: ["Rename", "Duplicate", "Delete"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Actions", items: ["Rename", "Duplicate", "Delete"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
