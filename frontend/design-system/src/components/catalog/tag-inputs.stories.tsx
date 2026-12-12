import type { Meta, StoryObj } from "@storybook/react";

import { TagInputs } from "../presets/tag-inputs";

const meta = {
  title: "Catalog/Data/Tag inputs",
  component: TagInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof TagInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Keywords", limit: 3 },
};

export const Light: Story = {
  args: { label: "Keywords", limit: 3 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Keywords", limit: 3 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
