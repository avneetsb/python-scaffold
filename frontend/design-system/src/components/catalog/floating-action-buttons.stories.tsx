import type { Meta, StoryObj } from "@storybook/react";

import { FloatingActionButtons } from "./floating-action-buttons";

const meta = {
  title: "Catalog/Data/Floating Action Buttons (FAB)",
  component: FloatingActionButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof FloatingActionButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
