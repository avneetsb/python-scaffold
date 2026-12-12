import type { Meta, StoryObj } from "@storybook/react";

import { SearchBars } from "../presets/search-bars";

const meta = {
  title: "Catalog/Data/Search bars",
  component: SearchBars,
  tags: ["autodocs"],
} satisfies Meta<typeof SearchBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Search", placeholder: "Search…" },
};

export const WithQuery: Story = {
  args: { label: "Search", defaultValue: "AAPL" },
};

export const Disabled: Story = {
  args: { label: "Search", disabled: true },
};

export const Light: Story = {
  args: { label: "Search" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Search" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
