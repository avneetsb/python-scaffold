import type { Meta, StoryObj } from "@storybook/react";

import { Timelines } from "./timelines";

const meta = {
  title: "Catalog/Data/Timelines",
  component: Timelines,
  tags: ["autodocs"],
} satisfies Meta<typeof Timelines>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    events: [
      { date: "2026-01-15", text: "Kick-off meeting" },
      { date: "2026-03-02", text: "Project created" },
      { date: "2026-04-10", text: "First release" },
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
  args: { ...Default.args, error: "History unavailable" },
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
