import type { Meta, StoryObj } from "@storybook/react";

import { RadioCards } from "./radio-cards";

const meta = {
  title: "Catalog/Data/Radio cards",
  component: RadioCards,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
