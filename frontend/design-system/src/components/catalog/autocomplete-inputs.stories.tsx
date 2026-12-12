import type { Meta, StoryObj } from "@storybook/react";

import { AutocompleteInputs } from "../presets/autocomplete-inputs";

const meta = {
  title: "Catalog/Data/Autocomplete inputs",
  component: AutocompleteInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof AutocompleteInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Assignee" },
};

export const CustomSuggestions: Story = {
  args: { label: "Ticker", suggestions: ["AAPL", "MSFT", "NVDA", "AMZN"] },
};

export const Light: Story = {
  args: { label: "Assignee" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Assignee" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
