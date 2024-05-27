import { FilterOptionsSection } from "../FilterOptionsSection";
import {render} from "@test/test.utils";

describe('<FilterOptionsSection />', () => {
    it('renders <FilterOptionsSection /> successfully', () => {
        const {getByTestId} = render(<FilterOptionsSection data-testid={'filter-options-section'}/>)
        expect(getByTestId('filter-options-section')).toBeInTheDocument();
    });
});
