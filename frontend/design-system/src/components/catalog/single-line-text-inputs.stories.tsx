import type { Meta, StoryObj } from "@storybook/react";

import { SingleLineTextInputs } from "../presets/single-line-text-inputs";

const meta = {
  title: "Catalog/Data/Single-line text inputs",
  component: SingleLineTextInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof SingleLineTextInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Project name", maxLength: 60 },
};

export const Disabled: Story = {
  args: { label: "Project name", disabled: true },
};

export const Light: Story = {
  args: { label: "Project name" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Project name" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
