import type { Meta, StoryObj } from "@storybook/react";

import { PercentageInputs } from "./percentage-inputs";

const meta = {
  title: "Catalog/Data/Percentage inputs",
  component: PercentageInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PercentageInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
