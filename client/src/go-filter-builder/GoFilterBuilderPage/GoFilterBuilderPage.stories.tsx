import type {Meta, StoryObj} from '@storybook/react';
import { GoFilterBuilderPage } from './GoFilterBuilderPage';

const meta: any = {
    title: 'GoFilterBuilderPage',
    component: GoFilterBuilderPage,
    tags: ['autodocs'],
} satisfies Meta<typeof GoFilterBuilderPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
    },
};
