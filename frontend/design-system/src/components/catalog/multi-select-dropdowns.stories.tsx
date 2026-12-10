import type { Meta, StoryObj } from "@storybook/react";

import { MultiSelectDropdowns } from "./multi-select-dropdowns";

const meta = {
  title: "Catalog/Components/Multi-select dropdowns",
  component: MultiSelectDropdowns,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectDropdowns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
