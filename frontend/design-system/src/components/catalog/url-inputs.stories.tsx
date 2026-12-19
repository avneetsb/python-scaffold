import type { Meta, StoryObj } from "@storybook/react";

import { URLInputs } from "../presets/url-inputs";

const meta = {
  title: "Catalog/Data/URL inputs",
  component: URLInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof URLInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Website" },
};

export const Disabled: Story = {
  args: { label: "Website", disabled: true },
};

export const Light: Story = {
  args: { label: "Website" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Website" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
