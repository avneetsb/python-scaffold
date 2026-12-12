import type { Meta, StoryObj } from "@storybook/react";

import { EditableDataGrids } from "./editable-data-grids";

const meta = {
  title: "Catalog/Data/Editable data grids",
  component: EditableDataGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof EditableDataGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { initial: [] },
};

export const Loading: Story = {
  args: { loading: true },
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
