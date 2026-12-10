import type { Meta, StoryObj } from "@storybook/react";

import { SearchBars } from "./search-bars";

const meta = {
  title: "Catalog/Components/Search bars",
  component: SearchBars,
  tags: ["autodocs"],
} satisfies Meta<typeof SearchBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
