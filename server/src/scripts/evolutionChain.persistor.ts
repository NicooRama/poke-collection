import {connectToMongo} from "../core/mongo";
import {EvolutionChainService} from "../evolutionChain/evolutionChain.service";
import axios, {AxiosResponse} from 'axios';

const main = async () => {
    await connectToMongo();

    const ids = [...(Array(549)).keys()];
    ids.shift();
    console.log("Looking for chains data");

    for(let i=0; i<ids.length; i++) {
        const id = ids[i];
        console.log(`Looking for chain [${id}]`)
        let response: AxiosResponse;
        try {
            response = await axios.get(`https://pokeapi.co/api/v2/evolution-chain/${id}`)
        } catch (e) {
            console.log(`Error found looking for chain ${[id]}`);
            continue;
        }
        const chain = response.data;
        console.log(`Persisting chain [${chain.id}]`);
        try {
            await EvolutionChainService.save(chain);
        } catch (e) {
            console.log(`Error found persisting chain ${[chain.id]}`);
            continue;
        }
        console.log(`Chain ${[chain.id]} persisted successfully`);
    }
};

main();
