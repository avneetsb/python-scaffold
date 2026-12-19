import type { Meta, StoryObj } from "@storybook/react";

import { PasteBasedTradeImport } from "./paste-based-trade-import";

const meta = {
  title: "Catalog/Data/Paste-based trade import",
  component: PasteBasedTradeImport,
  tags: ["autodocs"],
} satisfies Meta<typeof PasteBasedTradeImport>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { initialText: "" },
};

export const ParentError: Story = {
  args: { error: "The broker file was rejected." },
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
