import type { Meta, StoryObj } from "@storybook/react";

import { IndeterminateTriStateCheckboxes } from "./indeterminate-tri-state-checkboxes";

const meta = {
  title: "Catalog/Data/Indeterminate tri-state checkboxes",
  component: IndeterminateTriStateCheckboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof IndeterminateTriStateCheckboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
