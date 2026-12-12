import type { Meta, StoryObj } from "@storybook/react";

import { Buttons } from "../presets/buttons";

const meta = {
  title: "Catalog/Actions/Buttons",
  component: Buttons,
  tags: ["autodocs"],
} satisfies Meta<typeof Buttons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Save" },
};

export const Loading: Story = {
  args: { label: "Save", state: "loading" },
};

export const ErrorState: Story = {
  args: { label: "Save", state: "error", errorText: "Could not save. Try again." },
};

export const Disabled: Story = {
  args: { label: "Save", state: "disabled" },
};

export const Light: Story = {
  args: { label: "Save" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Save" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
