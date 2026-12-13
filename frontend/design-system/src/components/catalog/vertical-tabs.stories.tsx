import type { Meta, StoryObj } from "@storybook/react";

import { VerticalTabs } from "./vertical-tabs";

const meta = {
  title: "Catalog/Data/Vertical tabs",
  component: VerticalTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tabs: [
      { id: "profile", label: "Profile" },
      { id: "billing", label: "Billing" },
      { id: "security", label: "Security" },
    ],
    panels: {
      profile: "Name, photo and contact details.",
      billing: "Plan, invoices and payment method.",
      security: "Password and two-factor sign-in.",
    },
    defaultValue: "profile",
  },
};

export const Empty: Story = {
  args: { tabs: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
