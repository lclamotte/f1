import { useF1Store } from '../../store/f1Store';
import { useSeasonData } from '../../hooks/useF1Data';
import './DriverSelector.css';

export function DriverSelector() {
    const { selectedDriver, setSelectedDriver } = useF1Store();
    const { drivers, teams } = useSeasonData();

    // Group drivers by team
    const driversByTeam = drivers.reduce((acc, driver) => {
        if (!acc[driver.team]) {
            acc[driver.team] = [];
        }
        acc[driver.team].push(driver);
        return acc;
    }, {} as Record<string, typeof drivers>);

    return (
        <div className="driver-selector">
            <label className="selector-label">Driver</label>
            <select
                className="selector-dropdown"
                value={selectedDriver || ''}
                onChange={(e) => setSelectedDriver(e.target.value || null)}
            >
                <option value="">All Drivers (Winners)</option>
                {Object.entries(driversByTeam).map(([teamId, teamDrivers]) => (
                    <optgroup key={teamId} label={teams[teamId]?.name || teamId}>
                        {teamDrivers.map((driver) => (
                            <option key={driver.id} value={driver.id}>
                                #{driver.number} {driver.name}
                            </option>
                        ))}
                    </optgroup>
                ))}
            </select>
        </div>
    );
}
