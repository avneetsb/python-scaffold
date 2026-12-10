import type { Meta, StoryObj } from "@storybook/react";

import { GeneralLedgerGrids } from "./general-ledger-grids";

const meta = {
  title: "Catalog/Data/General ledger grids",
  component: GeneralLedgerGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof GeneralLedgerGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
