import type { Meta, StoryObj } from "@storybook/react";

import { CalloutBoxes } from "./callout-boxes";

const meta = {
  title: "Catalog/Data/Callout boxes",
  component: CalloutBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof CalloutBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
