import type { Meta, StoryObj } from "@storybook/react";

import { ToggleButtons } from "./toggle-buttons";

const meta = {
  title: "Catalog/Data/Toggle buttons",
  component: ToggleButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof ToggleButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
