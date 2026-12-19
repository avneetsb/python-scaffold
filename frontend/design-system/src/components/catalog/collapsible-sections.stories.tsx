import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleSections } from "./collapsible-sections";

const meta = {
  title: "Catalog/Data/Collapsible sections",
  component: CollapsibleSections,
  tags: ["autodocs"],
} satisfies Meta<typeof CollapsibleSections>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "Billing address", children: "12 Harbour Street, Port Town", defaultOpen: false },
};

export const Open: Story = {
  args: { title: "Billing address", children: "12 Harbour Street, Port Town", defaultOpen: true },
};

export const Empty: Story = {
  args: { title: "Notes", children: null, defaultOpen: true },
};

export const Loading: Story = {
  args: { title: "Notes", defaultOpen: true, loading: true },
};

export const Failed: Story = {
  args: { title: "Notes", defaultOpen: true, error: "Notes could not be loaded." },
};

export const Disabled: Story = {
  args: { title: "Archived records", children: "Read only", disabled: true },
};

export const Light: Story = {
  args: { title: "Billing address", children: "12 Harbour Street, Port Town", defaultOpen: true },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { title: "Billing address", children: "12 Harbour Street, Port Town", defaultOpen: true },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
