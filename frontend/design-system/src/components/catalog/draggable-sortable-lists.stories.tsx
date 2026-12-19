import type { Meta, StoryObj } from "@storybook/react";

import { DraggableSortableLists } from "./draggable-sortable-lists";

const meta = {
  title: "Catalog/Data/Draggable/Sortable lists",
  component: DraggableSortableLists,
  tags: ["autodocs"],
} satisfies Meta<typeof DraggableSortableLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["First", "Second", "Third"], label: "Ranking" },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { items: ["First", "Second", "Third"], label: "Ranking" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { items: ["First", "Second", "Third"], label: "Ranking" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
