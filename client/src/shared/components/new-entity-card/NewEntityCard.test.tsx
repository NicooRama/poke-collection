import React from 'react';
import {screen} from '@testing-library/react';
import {NewEntityCard} from './NewEntityCard';
import {renderWithTheme} from "../../../utils/test.utils";

describe('<NewEntityCard />', () => {
    test('onClick fire event successfully', () => {
        const handleClick = jest.fn();
        renderWithTheme(<NewEntityCard description={'foo'} onClick={handleClick} />);
        const button = screen.getAllByRole('button')[1];
        button.click();
        expect(handleClick).toHaveBeenCalled();
    });

    test('renders description successfully', () => {
        const handleClick = jest.fn();
        renderWithTheme(<NewEntityCard description={'foo'} onClick={handleClick} />);
        expect(screen.getByText(/foo/i)).toBeInTheDocument()
    })
})
