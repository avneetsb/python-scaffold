import type { Meta, StoryObj } from "@storybook/react";

import { EditableDataGrids } from "./editable-data-grids";

const meta = {
  title: "Catalog/Data/Editable data grids",
  component: EditableDataGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof EditableDataGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
