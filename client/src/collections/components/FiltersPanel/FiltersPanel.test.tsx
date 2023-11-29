import {FiltersPanel} from "./FiltersPanel";
import {render} from "@test/test.utils";

describe('<FiltersPanel />', () => {
    it('renders <FiltersPanel /> successfully', () => {
        const {getByTestId} = render(<FiltersPanel data-testid={'filters-panel'}/>)
        expect(getByTestId('filters-panel')).toBeInTheDocument();
    });
});
    