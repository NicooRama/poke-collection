import { RaidShinyProbability } from "../RaidShinyProbability";
import {render} from "@test/test.utils";

describe('<RaidShinyProbability />', () => {
    it('renders <RaidShinyProbability /> successfully', () => {
        const {getByTestId} = render(<RaidShinyProbability data-testid={'raid-shiny-probability'}/>)
        expect(getByTestId('raid-shiny-probability')).toBeInTheDocument();
    });
});
