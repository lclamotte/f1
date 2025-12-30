// Mapping from race_id to circuit GeoJSON file identifier
// Data source: https://github.com/bacinger/f1-circuits

export interface TrackLayout {
    circuitId: string;
    name: string;
    // Sector boundaries as percentage of track (0-100)
    sector1End: number;
    sector2End: number;
}

// Map race_id from f1-2024-season.json to circuit file names
export const CIRCUIT_MAPPINGS: Record<string, TrackLayout> = {
    bahrain: { circuitId: 'bh-2004', name: 'Bahrain International Circuit', sector1End: 33, sector2End: 66 },
    saudi_arabia: { circuitId: 'sa-2021', name: 'Jeddah Corniche Circuit', sector1End: 33, sector2End: 66 },
    australia: { circuitId: 'au-1953', name: 'Albert Park Circuit', sector1End: 33, sector2End: 66 },
    japan: { circuitId: 'jp-1962', name: 'Suzuka International Racing Course', sector1End: 33, sector2End: 66 },
    china: { circuitId: 'cn-2004', name: 'Shanghai International Circuit', sector1End: 33, sector2End: 66 },
    miami: { circuitId: 'us-2022', name: 'Miami International Autodrome', sector1End: 33, sector2End: 66 },
    emilia_romagna: { circuitId: 'it-1953', name: 'Autodromo Enzo e Dino Ferrari', sector1End: 33, sector2End: 66 },
    monaco: { circuitId: 'mc-1929', name: 'Circuit de Monaco', sector1End: 33, sector2End: 66 },
    canada: { circuitId: 'ca-1978', name: 'Circuit Gilles Villeneuve', sector1End: 33, sector2End: 66 },
    spain: { circuitId: 'es-1991', name: 'Circuit de Barcelona-Catalunya', sector1End: 33, sector2End: 66 },
    austria: { circuitId: 'at-1969', name: 'Red Bull Ring', sector1End: 33, sector2End: 66 },
    great_britain: { circuitId: 'gb-1948', name: 'Silverstone Circuit', sector1End: 33, sector2End: 66 },
    hungary: { circuitId: 'hu-1986', name: 'Hungaroring', sector1End: 33, sector2End: 66 },
    belgium: { circuitId: 'be-1925', name: 'Circuit de Spa-Francorchamps', sector1End: 33, sector2End: 66 },
    netherlands: { circuitId: 'nl-1948', name: 'Circuit Zandvoort', sector1End: 33, sector2End: 66 },
    italy: { circuitId: 'it-1922', name: 'Autodromo Nazionale Monza', sector1End: 33, sector2End: 66 },
    azerbaijan: { circuitId: 'az-2016', name: 'Baku City Circuit', sector1End: 33, sector2End: 66 },
    singapore: { circuitId: 'sg-2008', name: 'Marina Bay Street Circuit', sector1End: 33, sector2End: 66 },
    united_states: { circuitId: 'us-2012', name: 'Circuit of the Americas', sector1End: 33, sector2End: 66 },
    mexico: { circuitId: 'mx-1962', name: 'Autódromo Hermanos Rodríguez', sector1End: 33, sector2End: 66 },
    brazil: { circuitId: 'br-1940', name: 'Autódromo José Carlos Pace', sector1End: 33, sector2End: 66 },
    las_vegas: { circuitId: 'us-2023', name: 'Las Vegas Street Circuit', sector1End: 33, sector2End: 66 },
    qatar: { circuitId: 'qa-2004', name: 'Lusail International Circuit', sector1End: 33, sector2End: 66 },
    abu_dhabi: { circuitId: 'ae-2009', name: 'Yas Marina Circuit', sector1End: 33, sector2End: 66 },
};

// GeoJSON Feature structure
export interface CircuitGeoJSON {
    type: 'FeatureCollection';
    name: string;
    bbox: [number, number, number, number];
    features: Array<{
        type: 'Feature';
        properties: {
            id: string;
            Location: string;
            Name: string;
            opened: number;
            firstgp: number;
            length: number;
            altitude: number;
        };
        bbox: [number, number, number, number];
        geometry: {
            type: 'LineString';
            coordinates: [number, number][];
        };
    }>;
}

// Base URL for fetching circuit GeoJSON
const CIRCUITS_BASE_URL = 'https://raw.githubusercontent.com/bacinger/f1-circuits/master/circuits';

// Fetch circuit GeoJSON from GitHub
export async function fetchCircuitGeoJSON(raceId: string): Promise<CircuitGeoJSON | null> {
    const mapping = CIRCUIT_MAPPINGS[raceId];
    if (!mapping) {
        console.warn(`No circuit mapping found for race: ${raceId}`);
        return null;
    }

    try {
        const response = await fetch(`${CIRCUITS_BASE_URL}/${mapping.circuitId}.geojson`);
        if (!response.ok) {
            throw new Error(`Failed to fetch circuit: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching circuit ${mapping.circuitId}:`, error);
        return null;
    }
}

// Convert GeoJSON coordinates to SVG path
export function geoJSONToSVGPath(coordinates: [number, number][]): string {
    if (coordinates.length === 0) return '';

    // Find bounds
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    coordinates.forEach(([lng, lat]) => {
        minX = Math.min(minX, lng);
        maxX = Math.max(maxX, lng);
        minY = Math.min(minY, lat);
        maxY = Math.max(maxY, lat);
    });

    const width = maxX - minX;
    const height = maxY - minY;
    const padding = 50;
    const svgSize = 500;
    const scale = (svgSize - padding * 2) / Math.max(width, height);

    // Convert to SVG coordinates (flip Y axis)
    const svgPoints = coordinates.map(([lng, lat]) => {
        const x = (lng - minX) * scale + padding;
        const y = svgSize - ((lat - minY) * scale + padding);
        return [x, y];
    });

    // Build path
    let path = `M ${svgPoints[0][0]} ${svgPoints[0][1]}`;
    for (let i = 1; i < svgPoints.length; i++) {
        path += ` L ${svgPoints[i][0]} ${svgPoints[i][1]}`;
    }
    path += ' Z'; // Close the path

    return path;
}

// Split coordinates into sectors
export function splitIntoSectors(
    coordinates: [number, number][],
    sector1End: number = 33,
    sector2End: number = 66
): [[number, number][], [number, number][], [number, number][]] {
    const total = coordinates.length;
    const s1End = Math.floor((sector1End / 100) * total);
    const s2End = Math.floor((sector2End / 100) * total);

    return [
        coordinates.slice(0, s1End + 1),
        coordinates.slice(s1End, s2End + 1),
        coordinates.slice(s2End),
    ];
}

// Sample sector performance data for demonstration
export type SectorPerformance = 'purple' | 'green' | 'red';

export interface DriverSectorData {
    [raceId: string]: {
        sector1: SectorPerformance;
        sector2: SectorPerformance;
        sector3: SectorPerformance;
    };
}

// Generate sample sector data for a driver
export function generateSampleSectorData(driverId: string, raceId: string): {
    sector1: SectorPerformance;
    sector2: SectorPerformance;
    sector3: SectorPerformance;
} {
    // Create deterministic but varied sector colors based on driver and race
    const hash = (driverId + raceId).split('').reduce((a, b) => {
        a = ((a << 5) - a) + b.charCodeAt(0);
        return a & a;
    }, 0);

    const colors: SectorPerformance[] = ['purple', 'green', 'red'];

    return {
        sector1: colors[Math.abs(hash) % 3],
        sector2: colors[Math.abs(hash * 7) % 3],
        sector3: colors[Math.abs(hash * 13) % 3],
    };
}
