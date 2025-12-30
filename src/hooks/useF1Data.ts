import { useMemo } from 'react';
import seasonData from '../data/f1-2024-season.json';
import { useF1Store, getColorForPosition, type PerformanceColor } from '../store/f1Store';

export interface Race {
    race_id: string;
    name: string;
    coords: [number, number];
    round_order: number;
    countryCode?: string;
}

export interface Team {
    name: string;
    color: string;
}

export interface Driver {
    id: string;
    name: string;
    number: number;
    team: string;
    teamColor: string;
}

export function useSeasonData() {
    const races = useMemo(() => {
        const countryMap: Record<string, string> = {
            bahrain: 'BH', saudi_arabia: 'SA', australia: 'AU', japan: 'JP', china: 'CN',
            miami: 'US', emilia_romagna: 'IT', monaco: 'MC', canada: 'CA', spain: 'ES',
            austria: 'AT', great_britain: 'GB', hungary: 'HU', belgium: 'BE', netherlands: 'NL',
            italy: 'IT', azerbaijan: 'AZ', singapore: 'SG', united_states: 'US', mexico: 'MX',
            brazil: 'BR', las_vegas: 'US', qatar: 'QA', abu_dhabi: 'AE'
        };

        return (seasonData.races as Race[]).map(race => ({
            ...race,
            countryCode: countryMap[race.race_id] || 'XX'
        }));
    }, []);

    const teams = useMemo(() => seasonData.teams as Record<string, Team>, []);

    const drivers = useMemo(() => {
        return Object.entries(seasonData.drivers).map(([id, driver]) => ({
            id,
            name: driver.name,
            number: driver.number,
            team: driver.team,
            teamColor: teams[driver.team]?.color || '#888888',
        }));
    }, [teams]);

    return { races, teams, drivers, seasonYear: seasonData.season_meta.year };
}

// Simulated race results - in production this would come from the JSON
function generateResults(driverId: string, raceId: string): {
    qualifying_pos: number;
    race_pos: number;
} {
    // Simple deterministic pseudo-random based on driver and race
    const hash = (driverId + raceId).split('').reduce((a, b) => {
        a = ((a << 5) - a) + b.charCodeAt(0);
        return a & a;
    }, 0);

    const qualifying_pos = (Math.abs(hash) % 20) + 1;
    const race_pos = (Math.abs(hash * 7) % 20) + 1;

    return { qualifying_pos, race_pos };
}

export function usePinColors() {
    const { selectedDriver, mode, isReplayActive, replayStep } = useF1Store();
    const { races, teams, drivers } = useSeasonData();

    return useMemo(() => {
        const pinColors: Record<string, { color: PerformanceColor; teamColor: string; position?: number }> = {};

        races.forEach((race) => {
            if (!selectedDriver) {
                // No driver selected - show constructor winner colors
                // For simplicity, alternate between top teams
                const winnerTeams = ['red_bull', 'ferrari', 'mclaren', 'mercedes'];
                const teamId = winnerTeams[race.round_order % winnerTeams.length];
                pinColors[race.race_id] = {
                    color: 'purple',
                    teamColor: teams[teamId]?.color || '#888888',
                };
            } else {
                const results = generateResults(selectedDriver, race.race_id);
                const pos = mode === 'qualifying' ? results.qualifying_pos : results.race_pos;
                const driverInfo = drivers.find(d => d.id === selectedDriver);

                pinColors[race.race_id] = {
                    color: getColorForPosition(pos, mode === 'qualifying'),
                    teamColor: driverInfo?.teamColor || '#888888',
                    position: pos,
                };
            }
        });

        return pinColors;
    }, [selectedDriver, mode, isReplayActive, replayStep, races, teams, drivers]);
}
