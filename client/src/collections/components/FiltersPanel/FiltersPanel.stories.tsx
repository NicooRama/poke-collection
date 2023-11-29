import type {Meta, StoryObj} from '@storybook/react';
import {FiltersPanel} from './FiltersPanel';

const meta: any = {
    title: 'FiltersPanel',
    component: FiltersPanel,
    tags: ['autodocs'],
} satisfies Meta<typeof FiltersPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
    },
};