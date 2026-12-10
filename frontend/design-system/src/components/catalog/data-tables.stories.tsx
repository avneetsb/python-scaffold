import type { Meta, StoryObj } from "@storybook/react";

import { DataTables } from "./data-tables";

const meta = {
  title: "Catalog/Data/Data tables",
  component: DataTables,
  tags: ["autodocs"],
} satisfies Meta<typeof DataTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
