import type { Meta, StoryObj } from "@storybook/react";

import { RadioButtons } from "./radio-buttons";

const meta = {
  title: "Catalog/Data/Radio buttons",
  component: RadioButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
