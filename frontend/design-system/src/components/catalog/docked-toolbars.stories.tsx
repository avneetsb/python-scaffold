import type { Meta, StoryObj } from "@storybook/react";

import { DockedToolbars } from "./docked-toolbars";

const meta = {
  title: "Catalog/Data/Docked toolbars",
  component: DockedToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof DockedToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
