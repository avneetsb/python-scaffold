import type { Meta, StoryObj } from "@storybook/react";

import { CalendarsSchedulers } from "./calendars-schedulers";

const meta = {
  title: "Catalog/Data/Calendars/Schedulers",
  component: CalendarsSchedulers,
  tags: ["autodocs"],
} satisfies Meta<typeof CalendarsSchedulers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    events: [
      { date: "2026-06-01", title: "Kickoff" },
      { date: "2026-06-02", title: "Review" },
      { date: "2026-06-02", title: "Demo" },
    ],
  },
};

export const Empty: Story = {
  args: { events: [] },
};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Schedule unavailable" },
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
