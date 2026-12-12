import type { Meta, StoryObj } from "@storybook/react";

import { GeneralLedgerGrids } from "./general-ledger-grids";

const meta = {
  title: "Catalog/Data/General ledger grids",
  component: GeneralLedgerGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof GeneralLedgerGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { lines: [] },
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
