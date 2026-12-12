import type { Meta, StoryObj } from "@storybook/react";

import { MaskedInputs } from "./masked-inputs";

const meta = {
  title: "Catalog/Data/Masked inputs",
  component: MaskedInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof MaskedInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
