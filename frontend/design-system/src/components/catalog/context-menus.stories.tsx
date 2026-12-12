import type { Meta, StoryObj } from "@storybook/react";

import { ContextMenus } from "../presets/context-menus";

const meta = {
  title: "Catalog/Data/Context menus",
  component: ContextMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof ContextMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Context area", items: ["Copy", "Paste", "Delete"] },
};

export const Light: Story = {
  args: { label: "Context area", items: ["Copy", "Paste", "Delete"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Context area", items: ["Copy", "Paste", "Delete"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
