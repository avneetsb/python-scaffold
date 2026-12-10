import type { Meta, StoryObj } from "@storybook/react";

import { InvoicePreviews } from "./invoice-previews";

const meta = {
  title: "Catalog/Data/Invoice previews",
  component: InvoicePreviews,
  tags: ["autodocs"],
} satisfies Meta<typeof InvoicePreviews>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
