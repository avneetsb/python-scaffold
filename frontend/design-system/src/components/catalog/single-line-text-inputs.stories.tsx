import type { Meta, StoryObj } from "@storybook/react";

import { SingleLineTextInputs } from "./single-line-text-inputs";

const meta = {
  title: "Catalog/Data/Single-line text inputs",
  component: SingleLineTextInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof SingleLineTextInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
