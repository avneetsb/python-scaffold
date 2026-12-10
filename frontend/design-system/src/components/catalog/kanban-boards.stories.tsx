import type { Meta, StoryObj } from "@storybook/react";

import { KanbanBoards } from "./kanban-boards";

const meta = {
  title: "Catalog/Data/Kanban boards",
  component: KanbanBoards,
  tags: ["autodocs"],
} satisfies Meta<typeof KanbanBoards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
