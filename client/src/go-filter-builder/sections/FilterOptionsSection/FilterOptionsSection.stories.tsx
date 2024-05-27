import type {Meta, StoryObj} from '@storybook/react';
import { FilterOptionsSection } from './FilterOptionsSection';

const meta: any = {
    title: 'FilterOptionsSection',
    component: FilterOptionsSection,
    tags: ['autodocs'],
} satisfies Meta<typeof FilterOptionsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
    },
};
