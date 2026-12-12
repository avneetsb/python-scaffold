import type { Meta, StoryObj } from "@storybook/react";

import { BentoGrids } from "./bento-grids";

const meta = {
  title: "Catalog/Data/Bento grids",
  component: BentoGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof BentoGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tiles: [
      { id: "wide", label: "Overview", span: 2 },
      { id: "small", label: "Alerts", span: 1 },
      { id: "full", label: "Summary", span: 3 },
    ],
    columns: 4,
  },
};

export const Empty: Story = {
  args: { tiles: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: {
    tiles: [
      { id: "wide", label: "Overview", span: 2 },
      { id: "small", label: "Alerts", span: 1 },
      { id: "full", label: "Summary", span: 3 },
    ],
    columns: 4,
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
    tiles: [
      { id: "wide", label: "Overview", span: 2 },
      { id: "small", label: "Alerts", span: 1 },
      { id: "full", label: "Summary", span: 3 },
    ],
    columns: 4,
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
