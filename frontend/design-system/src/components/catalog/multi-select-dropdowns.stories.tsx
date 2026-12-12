import type { Meta, StoryObj } from "@storybook/react";

import { MultiSelectDropdowns } from "./multi-select-dropdowns";

const meta = {
  title: "Catalog/Data/Multi-select dropdowns",
  component: MultiSelectDropdowns,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectDropdowns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
