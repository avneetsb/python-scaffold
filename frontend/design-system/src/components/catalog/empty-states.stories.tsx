import type { Meta, StoryObj } from "@storybook/react";

import { EmptyStates } from "../presets/empty-states";

const meta = {
  title: "Catalog/Data/Empty states",
  component: EmptyStates,
  tags: ["autodocs"],
} satisfies Meta<typeof EmptyStates>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "No invoices yet",
    description: "Invoices you send to customers appear here.",
    actionLabel: "Create an invoice",
  },
};

export const WithoutAction: Story = {
  args: {
    title: "No results",
    description: "Nothing matches the current filters. Clear a filter to see more.",
    actionLabel: "",
  },
};

export const Light: Story = {
  args: {
    title: "No invoices yet",
    description: "Invoices you send to customers appear here.",
    actionLabel: "Create an invoice",
  },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {
    title: "No invoices yet",
    description: "Invoices you send to customers appear here.",
    actionLabel: "Create an invoice",
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
