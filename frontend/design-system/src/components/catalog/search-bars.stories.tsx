import type { Meta, StoryObj } from "@storybook/react";

import { SearchBars } from "./search-bars";

const meta = {
  title: "Catalog/Data/Search bars",
  component: SearchBars,
  tags: ["autodocs"],
} satisfies Meta<typeof SearchBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
