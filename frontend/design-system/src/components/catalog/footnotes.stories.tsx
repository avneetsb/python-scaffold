import type { Meta, StoryObj } from "@storybook/react";

import { Footnotes } from "../presets/footnotes";

const meta = {
  title: "Catalog/Data/Footnotes",
  component: Footnotes,
  tags: ["autodocs"],
} satisfies Meta<typeof Footnotes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    notes: [
      { id: "src", text: "Source: 2025 annual survey." },
      { id: "method", text: "Method described in appendix B." },
    ],
  },
};

export const Empty: Story = {
  args: { notes: [] },
};

export const Light: Story = {
  args: {
    notes: [
      { id: "src", text: "Source: 2025 annual survey." },
      { id: "method", text: "Method described in appendix B." },
    ],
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
    notes: [
      { id: "src", text: "Source: 2025 annual survey." },
      { id: "method", text: "Method described in appendix B." },
    ],
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
