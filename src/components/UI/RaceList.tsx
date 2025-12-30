import { useF1Store, PERFORMANCE_COLORS } from '../../store/f1Store';
import { useSeasonData, usePinColors } from '../../hooks/useF1Data';
import './RaceList.css';

// Circuit location names for each race
const RACE_LOCATIONS: Record<string, string> = {
    bahrain: 'Sakhir',
    saudi_arabia: 'Jeddah',
    australia: 'Melbourne',
    japan: 'Suzuka',
    china: 'Shanghai',
    miami: 'Miami',
    emilia_romagna: 'Imola',
    monaco: 'Monaco',
    canada: 'Montreal',
    spain: 'Barcelona',
    austria: 'Spielberg',
    great_britain: 'Silverstone',
    hungary: 'Budapest',
    belgium: 'Spa',
    netherlands: 'Zandvoort',
    italy: 'Monza',
    azerbaijan: 'Baku',
    singapore: 'Marina Bay',
    united_states: 'Austin',
    mexico: 'Mexico City',
    brazil: 'Interlagos',
    las_vegas: 'Las Vegas',
    qatar: 'Lusail',
    abu_dhabi: 'Yas Marina',
};

// Convert country code to flag emoji
function getFlagEmoji(countryCode: string): string {
    const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
}

export function RaceList() {
    const { races } = useSeasonData();
    const pinColors = usePinColors();
    const { selectedRaceId, setSelectedRaceId, selectedDriver } = useF1Store();

    return (
        <div className="race-list">
            <h3 className="race-list-title">2024 Calendar</h3>
            <div className="race-list-scroll">
                {races.map((race) => {
                    const pinData = pinColors[race.race_id];
                    const color = pinData ? PERFORMANCE_COLORS[pinData.color] : '#888888';
                    const isSelected = selectedRaceId === race.race_id;

                    return (
                        <button
                            key={race.race_id}
                            className={`race-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => setSelectedRaceId(race.race_id)}
                        >
                            <span className="race-round">R{race.round_order}</span>
                            <span className="race-flag">{race.countryCode && getFlagEmoji(race.countryCode)}</span>
                            <span className="race-location">{RACE_LOCATIONS[race.race_id] || race.name.replace(' Grand Prix', '')}</span>
                            {selectedDriver && pinData && (
                                <span className="race-position">P{pinData.position}</span>
                            )}
                            <span
                                className="race-indicator"
                                style={{ backgroundColor: color }}
                            />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
