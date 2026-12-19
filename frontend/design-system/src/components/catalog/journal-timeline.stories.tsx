import type { Meta, StoryObj } from "@storybook/react";

import { JournalTimeline } from "./journal-timeline";

const meta = {
  title: "Catalog/Data/Journal timeline",
  component: JournalTimeline,
  tags: ["autodocs"],
} satisfies Meta<typeof JournalTimeline>;

export default meta;

type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: {},
};
export const Empty: Story = {
  args: { events: [] },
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
