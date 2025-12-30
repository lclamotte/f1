import { useCallback, useMemo, useEffect } from 'react';
import { useF1Store, PERFORMANCE_COLORS } from '../../store/f1Store';
import {
    splitIntoSectors,
    generateSampleSectorData,
    CIRCUIT_MAPPINGS
} from '../../data/track-layouts';
import './TrackOverlay.css';

// Convert coordinates to individual sector SVG paths
function coordinatesToSectorPaths(coordinates: [number, number][]): {
    sector1: string;
    sector2: string;
    sector3: string;
    viewBox: string;
} {
    if (coordinates.length === 0) {
        return { sector1: '', sector2: '', sector3: '', viewBox: '0 0 500 500' };
    }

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

    // Center the track
    const offsetX = (svgSize - width * scale) / 2;
    const offsetY = (svgSize - height * scale) / 2;

    // Convert to SVG coordinates
    const toSVG = (coord: [number, number]): [number, number] => {
        const x = (coord[0] - minX) * scale + offsetX;
        const y = svgSize - ((coord[1] - minY) * scale + offsetY);
        return [x, y];
    };

    // Split into sectors
    const [s1Coords, s2Coords, s3Coords] = splitIntoSectors(coordinates);

    // Create paths for each sector
    const createPath = (coords: [number, number][]): string => {
        if (coords.length === 0) return '';
        const svgCoords = coords.map(toSVG);
        let path = `M ${svgCoords[0][0].toFixed(2)} ${svgCoords[0][1].toFixed(2)}`;
        for (let i = 1; i < svgCoords.length; i++) {
            path += ` L ${svgCoords[i][0].toFixed(2)} ${svgCoords[i][1].toFixed(2)}`;
        }
        return path;
    };

    return {
        sector1: createPath(s1Coords),
        sector2: createPath(s2Coords),
        sector3: createPath(s3Coords),
        viewBox: `0 0 ${svgSize} ${svgSize}`,
    };
}

export function TrackOverlay() {
    const {
        trackData,
        sectorColors,
        selectedRaceId,
        selectedDriver,
        returnToGlobe,
        setSectorColors
    } = useF1Store();

    // Update sector colors when driver changes
    useEffect(() => {
        if (selectedDriver && selectedRaceId) {
            const sectorData = generateSampleSectorData(selectedDriver, selectedRaceId);
            setSectorColors(sectorData);
        }
    }, [selectedDriver, selectedRaceId, setSectorColors]);

    // Get circuit name
    const circuitName = useMemo(() => {
        if (!selectedRaceId) return '';
        const mapping = CIRCUIT_MAPPINGS[selectedRaceId];
        return mapping?.name || selectedRaceId;
    }, [selectedRaceId]);

    // Convert track data to SVG paths
    const sectorPaths = useMemo(() => {
        if (!trackData?.features?.[0]?.geometry?.coordinates) {
            return { sector1: '', sector2: '', sector3: '', viewBox: '0 0 500 500' };
        }
        return coordinatesToSectorPaths(trackData.features[0].geometry.coordinates);
    }, [trackData]);

    // Handle close
    const handleClose = useCallback(() => {
        returnToGlobe();
    }, [returnToGlobe]);

    // Handle keyboard
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleClose]);

    if (!trackData) return null;

    return (
        <div className="track-panel">
            <div className="track-panel-content">
                <div className="track-header">
                    <h2 className="track-title">{circuitName}</h2>
                    <button className="track-close-btn" onClick={handleClose}>
                        <span>×</span>
                    </button>
                </div>

                <div className="track-svg-container">
                    <svg
                        viewBox={sectorPaths.viewBox}
                        className="track-svg"
                        preserveAspectRatio="xMidYMid meet"
                    >
                        {/* Background glow effect */}
                        <defs>
                            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                                <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                                <feMerge>
                                    <feMergeNode in="coloredBlur" />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                        </defs>

                        {/* Track shadow/base */}
                        <g className="track-shadow">
                            <path
                                d={`${sectorPaths.sector1} ${sectorPaths.sector2} ${sectorPaths.sector3}`}
                                fill="none"
                                stroke="rgba(0,0,0,0.4)"
                                strokeWidth="16"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>

                        {/* Sector 1 */}
                        <path
                            d={sectorPaths.sector1}
                            fill="none"
                            stroke={PERFORMANCE_COLORS[sectorColors.sector1]}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="sector-path sector-1"
                            filter="url(#glow)"
                        />

                        {/* Sector 2 */}
                        <path
                            d={sectorPaths.sector2}
                            fill="none"
                            stroke={PERFORMANCE_COLORS[sectorColors.sector2]}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="sector-path sector-2"
                            filter="url(#glow)"
                        />

                        {/* Sector 3 */}
                        <path
                            d={sectorPaths.sector3}
                            fill="none"
                            stroke={PERFORMANCE_COLORS[sectorColors.sector3]}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="sector-path sector-3"
                            filter="url(#glow)"
                        />
                    </svg>
                </div>

                {/* Sector Legend */}
                <div className="sector-legend">
                    <div className="sector-legend-item">
                        <div
                            className="sector-color-box"
                            style={{ backgroundColor: PERFORMANCE_COLORS[sectorColors.sector1] }}
                        />
                        <span>S1</span>
                    </div>
                    <div className="sector-legend-item">
                        <div
                            className="sector-color-box"
                            style={{ backgroundColor: PERFORMANCE_COLORS[sectorColors.sector2] }}
                        />
                        <span>S2</span>
                    </div>
                    <div className="sector-legend-item">
                        <div
                            className="sector-color-box"
                            style={{ backgroundColor: PERFORMANCE_COLORS[sectorColors.sector3] }}
                        />
                        <span>S3</span>
                    </div>
                </div>

                {!selectedDriver && (
                    <p className="track-hint">Select a driver to see sector times</p>
                )}
            </div>
        </div>
    );
}
