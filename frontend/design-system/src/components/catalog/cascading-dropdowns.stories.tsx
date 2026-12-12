import type { Meta, StoryObj } from "@storybook/react";

import { CascadingDropdowns } from "../presets/cascading-dropdowns";

const meta = {
  title: "Catalog/Data/Cascading dropdowns",
  component: CascadingDropdowns,
  tags: ["autodocs"],
} satisfies Meta<typeof CascadingDropdowns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const Light: Story = {
  args: {},
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {},
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
