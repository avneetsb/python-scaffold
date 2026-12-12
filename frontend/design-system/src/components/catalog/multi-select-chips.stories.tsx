import type { Meta, StoryObj } from "@storybook/react";

import { MultiSelectChips } from "./multi-select-chips";

const meta = {
  title: "Catalog/Data/Multi-select chips",
  component: MultiSelectChips,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectChips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
