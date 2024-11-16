import {League, PokemonPvpInfo} from "../../pvpInfo/pvpInfo.interface";
import {PvpokeAdapter} from "../../providers/pvpoke/pvpoke.adapter";
import axios from "axios";
import * as fs from "fs";
import {initPuppeteer} from "../../../shared/puppeteer.utils";
import {innerHTML, textContent} from "../../../shared/dom.utils";
import {leagues} from "../../pvpInfo/pvpInfo.constants";
import {PvpInfoService} from "../../pvpInfo/pvpInfo.service";
import {connectToMongo, disconnectFromMongo} from "../../../core/mongo";
import {ApiLogger, Result} from "@consus/node-core";

export const pvpInfoToPokemonName = (pvpInfo: PokemonPvpInfo) => {
    return PvpokeAdapter.toName(pvpInfo.name, pvpInfo.shadow);
}

// export const hasIVsSetted = (pvpInfo: PokemonPvpInfo, league: League) => {
//     return pvpInfo.leagues[league].perfectIVs.atk !== undefined || pvpInfo.leagues[league].perfectIVs.def !== undefined || pvpInfo.leagues[league].perfectIVs.hp !== undefined;
// }

export const pvpokeNameToLink = (name: string, cp: number | string) => {
    return `https://pvpoke.com/rankings/all/${cp}/overall/${name}/`;
}

//${PvpokeAdapter.getCpFromLeague(league)}

const logger = new ApiLogger();

const getPvpInfoFromPvpoke = async (pokemonUrl: string, {page, helper}: any) => {
    await page.goto(pokemonUrl);
    await page.waitForSelector('.details.active');
    const container = await helper.getHTMLElement('.details.active .stat-row.rank-1 .value');
    const data = innerHTML(container).replace('<br>', ' ');
    const [_, level, ivs, __, cp] = data.split(' ');
    const [atk, def, hp] = ivs.split('/');
    return {level: Number(level), cp: Number(cp), atk: Number(atk), def: Number(def), hp: Number(hp)};
}

const sleep = (seconds: number) => {
    return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}

const main = async () => {
    await connectToMongo();


    const action = 'PERSIST_PVP_IV_INFO';
    logger.info('Starting script to persist iv pvp info', {action, result: Result.IN_PROGRESS});

    logger.info('Looking for pvp info to search', {action, result: Result.IN_PROGRESS});
    const pvpInfos: any[] = await PvpInfoService.findWithoutIVs();
    // const pvpInfos: any[] = await PvpInfoService.findToUpdateIVs();
    logger.info(`Found [${pvpInfos.length}] pvp infos to search`, {action, result: Result.IN_PROGRESS});
    const {page, helper} = await initPuppeteer();
    for(const pvpInfo of pvpInfos) {
        logger.info(`Starting to search ivs for [${pvpInfo.name}]`, {action, result: Result.IN_PROGRESS});
        const name = pvpInfoToPokemonName(pvpInfo);
        const pokemonLeagues = Object.keys(pvpInfo.toObject().leagues);
        const targetLeagues = leagues.filter(league => pokemonLeagues.includes(league));
        logger.info(`Starting to search leagues [${targetLeagues}] for [${pvpInfo.name}]`, {action, result: Result.IN_PROGRESS});
        const leaguesIVs = {};
        for(const league of targetLeagues) {
            const pokemonUrl= pvpokeNameToLink(name, PvpokeAdapter.getCpFromLeague(league));
            logger.info(`Starting to search [${league}] league for [${pvpInfo.name}] in pvpoke page [${pokemonUrl}]`, {action, result: Result.IN_PROGRESS});
            try {
                const {atk, def, hp} = await getPvpInfoFromPvpoke(pokemonUrl, {page, helper});
                await sleep(0.5);
                leaguesIVs[league] = {atk, def, hp};
            } catch (e) {
                logger.error(`Error searching [${league}] league for [${pvpInfo.name}] in pvpoke page`, {action, error: e});
                continue;
            }
            logger.info(`Found ivs for [${pvpInfo.name}] in [${league}] league`, {action, result: Result.SUCCESS});
        }
        logger.info(`Updating ivs for [${pvpInfo.name}]`, {action, result: Result.IN_PROGRESS});
        try {
            await PvpInfoService.updateLeaguesIVs(pvpInfo, leaguesIVs);
        } catch (e) {
            logger.error(`Error updating ivs for [${pvpInfo.name}]`, {action, error: e});
            continue;
        }
        logger.info(`Updated ivs for [${pvpInfo.name}]`, {action, result: Result.SUCCESS});
    }
    await disconnectFromMongo();
}

main();
