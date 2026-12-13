import type { Meta, StoryObj } from "@storybook/react";

import { ExpandablePanels } from "./expandable-panels";

const meta = {
  title: "Catalog/Data/Expandable panels",
  component: ExpandablePanels,
  tags: ["autodocs"],
} satisfies Meta<typeof ExpandablePanels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "Advanced options", children: "Retry failed payments up to three times." },
};

export const Open: Story = {
  args: {
    title: "Advanced options",
    children: "Retry failed payments up to three times.",
    defaultOpen: true,
  },
};

export const Empty: Story = {
  args: { title: "Advanced options", children: null, defaultOpen: true },
};

export const Loading: Story = {
  args: { title: "Advanced options", defaultOpen: true, loading: true },
};

export const Failed: Story = {
  args: { title: "Advanced options", defaultOpen: true, error: "Options could not be loaded." },
};

export const Disabled: Story = {
  args: { title: "Locked options", children: "Requires an administrator", disabled: true },
};

export const Light: Story = {
  args: {
    title: "Advanced options",
    children: "Retry failed payments up to three times.",
    defaultOpen: true,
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
    title: "Advanced options",
    children: "Retry failed payments up to three times.",
    defaultOpen: true,
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
