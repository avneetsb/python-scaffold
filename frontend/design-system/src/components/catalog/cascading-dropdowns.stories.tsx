import type { Meta, StoryObj } from "@storybook/react";

import { CascadingDropdowns } from "./cascading-dropdowns";

const meta = {
  title: "Catalog/Data/Cascading dropdowns",
  component: CascadingDropdowns,
  tags: ["autodocs"],
} satisfies Meta<typeof CascadingDropdowns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
