import type { Meta, StoryObj } from "@storybook/react";

import { FormSections } from "./form-sections";

const meta = {
  title: "Catalog/Data/Form sections",
  component: FormSections,
  tags: ["autodocs"],
} satisfies Meta<typeof FormSections>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
