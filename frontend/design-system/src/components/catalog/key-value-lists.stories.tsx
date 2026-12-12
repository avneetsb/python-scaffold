import type { Meta, StoryObj } from "@storybook/react";

import { KeyValueLists } from "./key-value-lists";

const meta = {
  title: "Catalog/Data/Key-value lists",
  component: KeyValueLists,
  tags: ["autodocs"],
} satisfies Meta<typeof KeyValueLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
