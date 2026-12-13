import type { Meta, StoryObj } from "@storybook/react";

import { AuditTrailLogs } from "./audit-trail-logs";

const meta = {
  title: "Catalog/Data/Audit trail logs",
  component: AuditTrailLogs,
  tags: ["autodocs"],
} satisfies Meta<typeof AuditTrailLogs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    events: [
      { at: 1, actor: "ada", action: "Created invoice" },
      { at: 3, actor: "grace", action: "Approved invoice" },
      { at: 2, actor: "ada", action: "Edited amount" },
    ],
  },
};

export const FilteredToOnePerson: Story = {
  args: {
    events: [
      { at: 1, actor: "ada", action: "Created invoice" },
      { at: 3, actor: "grace", action: "Approved invoice" },
      { at: 2, actor: "ada", action: "Edited amount" },
    ],
    actor: "ada",
  },
};

export const Empty: Story = {
  args: { events: [] },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Audit log unavailable" },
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
