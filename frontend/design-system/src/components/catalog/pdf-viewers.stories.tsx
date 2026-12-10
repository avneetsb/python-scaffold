import type { Meta, StoryObj } from "@storybook/react";

import { PDFViewers } from "./pdf-viewers";

const meta = {
  title: "Catalog/Data/PDF viewers",
  component: PDFViewers,
  tags: ["autodocs"],
} satisfies Meta<typeof PDFViewers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
