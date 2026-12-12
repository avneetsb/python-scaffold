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
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
