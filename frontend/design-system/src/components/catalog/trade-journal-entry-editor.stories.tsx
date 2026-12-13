import type { Meta, StoryObj } from "@storybook/react";

import { TradeJournalEntryEditor, emptyTradeDraft } from "./trade-journal-entry-editor";

const meta = {
  title: "Catalog/Data/Trade journal entry editor",
  component: TradeJournalEntryEditor,
  tags: ["autodocs"],
} satisfies Meta<typeof TradeJournalEntryEditor>;

export default meta;

type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: {},
};
export const Empty: Story = {
  args: { initial: emptyTradeDraft },
};
export const Loading: Story = {
  args: { loading: true },
};
export const ErrorState: Story = {
  args: { error: "Journal unavailable" },
};
export const Disabled: Story = {
  args: { disabled: true },
};
export const TickRule: Story = {
  args: { tickSizeMinor: 5, lotSize: 10 },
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
