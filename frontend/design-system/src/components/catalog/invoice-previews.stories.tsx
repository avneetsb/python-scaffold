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
  args: {
    lines: [
      { description: "Design sprint", quantity: 2, unitCents: 50000 },
      { description: "Hosting", quantity: 1, unitCents: 1999 },
    ],
    taxRate: 0.08,
  },
};

export const Empty: Story = {
  args: { lines: [] },
};

export const LineLeftOut: Story = {
  args: {
    lines: [
      { description: "Design sprint", quantity: 2, unitCents: 50000 },
      { description: "Free trial", quantity: 0, unitCents: 500 },
    ],
    taxRate: 0.08,
  },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Invoice unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
