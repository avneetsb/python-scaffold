import type { Meta, StoryObj } from "@storybook/react";

import { AutocompleteInputs } from "./autocomplete-inputs";

const meta = {
  title: "Catalog/Components/Autocomplete inputs",
  component: AutocompleteInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof AutocompleteInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
