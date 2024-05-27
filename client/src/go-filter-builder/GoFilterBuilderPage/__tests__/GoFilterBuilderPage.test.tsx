import { GoFilterBuilderPage } from "../GoFilterBuilderPage";
import {render} from "@test/test.utils";

describe('<GoFilterBuilderPage />', () => {
    it('renders <GoFilterBuilderPage /> successfully', () => {
        const {getByTestId} = render(<GoFilterBuilderPage data-testid={'go-filter-builder-page'}/>)
        expect(getByTestId('go-filter-builder-page')).toBeInTheDocument();
    });
});
