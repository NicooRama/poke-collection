import axios from 'axios';
import data from './data.json';

const main = async () => {
    for(let i=0; i<data.length; i++){
        const group = data[i];
        console.log(`Persistiendo Grupo [${i}]`)
        const toPersist = {
            pokemons: group.map((pokemon) => ({
                ...pokemon,
                status: 'pending'
            }))
        }
        await axios.post('http://localhost:4000/api/groups', toPersist)
    }
}

main();
