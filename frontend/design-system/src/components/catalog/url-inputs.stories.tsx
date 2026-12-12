import type { Meta, StoryObj } from "@storybook/react";

import { URLInputs } from "./url-inputs";

const meta = {
  title: "Catalog/Data/URL inputs",
  component: URLInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof URLInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
