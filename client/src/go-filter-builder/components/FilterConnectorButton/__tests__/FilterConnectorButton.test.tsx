import { FilterConnectorButton } from "../FilterConnectorButton";
import {render} from "@test/test.utils";

describe('<FilterConnectorButton />', () => {
    it('renders <FilterConnectorButton /> successfully', () => {
        const {getByTestId} = render(<FilterConnectorButton data-testid={'filter-connector-button'}/>)
        expect(getByTestId('filter-connector-button')).toBeInTheDocument();
    });
});
