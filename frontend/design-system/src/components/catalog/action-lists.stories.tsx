import type { Meta, StoryObj } from "@storybook/react";

import { ActionLists } from "./action-lists";

const meta = {
  title: "Catalog/Data/Action lists",
  component: ActionLists,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    actions: [
      { id: "rename", label: "Rename" },
      { id: "move", label: "Move", disabled: true },
    ],
    label: "Item actions",
  },
};

export const Empty: Story = {
  args: { actions: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: {
    actions: [
      { id: "rename", label: "Rename" },
      { id: "move", label: "Move", disabled: true },
    ],
    label: "Item actions",
  },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {
    actions: [
      { id: "rename", label: "Rename" },
      { id: "move", label: "Move", disabled: true },
    ],
    label: "Item actions",
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
