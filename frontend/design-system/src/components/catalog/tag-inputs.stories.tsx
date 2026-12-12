import type { Meta, StoryObj } from "@storybook/react";

import { TagInputs } from "./tag-inputs";

const meta = {
  title: "Catalog/Data/Tag inputs",
  component: TagInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof TagInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
