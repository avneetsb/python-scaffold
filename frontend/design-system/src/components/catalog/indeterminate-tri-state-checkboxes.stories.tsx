import type { Meta, StoryObj } from "@storybook/react";

import { IndeterminateTriStateCheckboxes } from "./indeterminate-tri-state-checkboxes";

const meta = {
  title: "Catalog/Components/Indeterminate tri-state checkboxes",
  component: IndeterminateTriStateCheckboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof IndeterminateTriStateCheckboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
