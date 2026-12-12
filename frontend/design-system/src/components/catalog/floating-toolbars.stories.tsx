import type { Meta, StoryObj } from "@storybook/react";

import { FloatingToolbars } from "./floating-toolbars";

const meta = {
  title: "Catalog/Data/Floating toolbars",
  component: FloatingToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof FloatingToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
