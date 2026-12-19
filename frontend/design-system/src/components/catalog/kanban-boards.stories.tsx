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
  args: {
    initial: {
      Todo: ["Write spec", "Design review"],
      Doing: ["Build parser"],
      Done: ["Set up repo"],
    },
  },
};

export const Empty: Story = {
  args: { initial: {} },
};

export const Disabled: Story = {
  args: { ...Default.args, disabled: true },
};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Board unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
