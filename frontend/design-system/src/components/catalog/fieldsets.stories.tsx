import type { Meta, StoryObj } from "@storybook/react";

import { Fieldsets } from "./fieldsets";

const meta = {
  title: "Catalog/Data/Fieldsets",
  component: Fieldsets,
  tags: ["autodocs"],
} satisfies Meta<typeof Fieldsets>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
