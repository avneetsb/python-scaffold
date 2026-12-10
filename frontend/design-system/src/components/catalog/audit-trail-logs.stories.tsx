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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
