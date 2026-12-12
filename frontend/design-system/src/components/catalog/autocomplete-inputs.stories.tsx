import type { Meta, StoryObj } from "@storybook/react";

import { AutocompleteInputs } from "./autocomplete-inputs";

const meta = {
  title: "Catalog/Data/Autocomplete inputs",
  component: AutocompleteInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof AutocompleteInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
