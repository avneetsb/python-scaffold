import type { Meta, StoryObj } from "@storybook/react";

import { CascadingDropdowns } from "./cascading-dropdowns";

const meta = {
  title: "Catalog/Components/Cascading dropdowns",
  component: CascadingDropdowns,
  tags: ["autodocs"],
} satisfies Meta<typeof CascadingDropdowns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
