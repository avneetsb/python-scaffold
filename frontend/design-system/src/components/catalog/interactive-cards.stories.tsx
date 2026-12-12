import type { Meta, StoryObj } from "@storybook/react";

import { InteractiveCards } from "./interactive-cards";

const meta = {
  title: "Catalog/Data/Interactive cards",
  component: InteractiveCards,
  tags: ["autodocs"],
} satisfies Meta<typeof InteractiveCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
