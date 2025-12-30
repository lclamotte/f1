import { useRef, useEffect, useCallback, useMemo } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import { useF1Store, PERFORMANCE_COLORS } from '../../store/f1Store';
import { useSeasonData, usePinColors } from '../../hooks/useF1Data';
import { fetchCircuitGeoJSON, generateSampleSectorData } from '../../data/track-layouts';
import './F1Globe.css';

interface GlobePoint {
    lat: number;
    lng: number;
    size: number;
    color: string;
    raceId: string;
    raceName: string;
}

export function F1Globe() {
    const globeRef = useRef<GlobeMethods | undefined>(undefined);
    const { races } = useSeasonData();
    const pinColors = usePinColors();
    const {
        selectedRaceId,
        setSelectedRaceId,
        setIsLoading,
        selectedDriver,
        viewMode,
        setViewMode,
        setTrackData,
        setSectorColors,
        setIsTransitioning,
        isTransitioning
    } = useF1Store();

    // Convert races to globe points
    const points = useMemo<GlobePoint[]>(() => {
        if (!selectedDriver) return []; // Hide dots when no driver selected (show pins instead)
        return races.map((race) => {
            const pinData = pinColors[race.race_id];
            return {
                lat: race.coords[0],
                lng: race.coords[1],
                size: 0.5,
                color: pinData ? PERFORMANCE_COLORS[pinData.color] : '#888888',
                raceId: race.race_id,
                raceName: race.name,
            };
        });
    }, [races, pinColors, selectedDriver]);

    // Data for HTML Pins (Flags)
    const htmlElements = useMemo(() => {
        if (selectedDriver) return []; // Hide pins when driver selected
        return races.map(race => ({
            lat: race.coords[0],
            lng: race.coords[1],
            name: race.name,
            raceId: race.race_id,
            countryCode: race.countryCode
        }));
    }, [races, selectedDriver]);

    // Initial globe setup
    useEffect(() => {
        if (globeRef.current) {
            // Set initial camera position
            globeRef.current.pointOfView({ lat: 30, lng: 0, altitude: 2.5 }, 0);

            // Enable auto-rotation initially
            const controls = globeRef.current.controls();
            if (controls) {
                controls.autoRotate = true;
                controls.autoRotateSpeed = 0.3;
                controls.enableDamping = true;
                controls.dampingFactor = 0.1;
            }

            setIsLoading(false);
        }
    }, [setIsLoading]);

    // Handle globe ready event for material customization
    const handleGlobeReady = useCallback(() => {
        if (!globeRef.current) return;

        // Configure Material for "Plastic/Toy" look
        const globeMaterial = globeRef.current.globeMaterial();
        if (globeMaterial) {
            // @ts-ignore
            globeMaterial.bumpScale = 10;
            // @ts-ignore
            globeMaterial.shininess = 1.2;
            // @ts-ignore
            globeMaterial.color.setHex(0xffffff);
        }

        // Add directional light for nice highlights
        const scene = globeRef.current.scene();
        const directionalLight = scene.children.find(obj => obj.type === 'DirectionalLight');
        if (directionalLight) {
            // @ts-ignore
            directionalLight.intensity = 2;
            // @ts-ignore
            directionalLight.position.set(1, 1, 1);
        } else {
            // Create light if not found
            // Note: react-globe.gl usually adds some lights, but we can add our own if needed.
            // taking safe path: just log if missing
            console.log("Directional light not found to update");
        }

        // Adjust Ambient Light
        const ambientLight = scene.children.find(obj => obj.type === 'AmbientLight');
        if (ambientLight) {
            // @ts-ignore
            ambientLight.intensity = 1.2;
        }
    }, []);

    // Load track data and transition to track view
    const loadTrackView = useCallback(async (raceId: string) => {
        setIsTransitioning(true);

        // Fetch the circuit GeoJSON
        const geoJSON = await fetchCircuitGeoJSON(raceId);

        if (geoJSON) {
            setTrackData(geoJSON);

            // Generate sector colors based on selected driver
            if (selectedDriver) {
                const sectorData = generateSampleSectorData(selectedDriver, raceId);
                setSectorColors(sectorData);
            }

            // Switch to track view
            setViewMode('track');
        }

        setIsTransitioning(false);
    }, [selectedDriver, setIsTransitioning, setTrackData, setSectorColors, setViewMode]);

    // Fly to selected race and load track
    useEffect(() => {
        if (selectedRaceId && globeRef.current && viewMode === 'globe' && !isTransitioning) {
            const race = races.find((r) => r.race_id === selectedRaceId);
            if (race) {
                // Stop auto-rotation when flying to a location
                const controls = globeRef.current.controls();
                if (controls) {
                    controls.autoRotate = false;
                }

                // Zoom in to show the region
                globeRef.current.pointOfView(
                    { lat: race.coords[0], lng: race.coords[1], altitude: 0.8 },
                    1500
                );

                // After zoom animation completes, load track view
                setTimeout(() => {
                    loadTrackView(selectedRaceId);
                }, 1600);
            }
        }
    }, [selectedRaceId, races, viewMode, isTransitioning, loadTrackView]);

    // Handle point click
    const handlePointClick = useCallback((point: object) => {
        const p = point as GlobePoint;
        setSelectedRaceId(p.raceId);
    }, [setSelectedRaceId]);

    // Custom point label
    const getPointLabel = useCallback((point: object) => {
        const p = point as GlobePoint;
        return `<div class="globe-tooltip">
      <span class="tooltip-name">${p.raceName}</span>
    </div>`;
    }, []);

    // Globe stays visible even in track view now

    return (
        <div className="globe-container">
            <Globe
                ref={globeRef}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundColor="rgba(0,0,0,0)"
                atmosphereColor="#ffffff"
                atmosphereAltitude={0.15}
                pointsData={points}
                pointLat="lat"
                pointLng="lng"
                pointColor="color"
                pointAltitude={0.01}
                pointRadius="size"
                pointLabel={getPointLabel}
                onPointClick={handlePointClick}
                htmlElementsData={htmlElements}
                htmlElement={d => {
                    const el = document.createElement('div');
                    // @ts-ignore
                    const flagUrl = `https://flagcdn.com/w40/${d.countryCode.toLowerCase()}.png`;
                    el.innerHTML = `
                        <div class="pin-container">
                            <div class="pin-head">
                                <img src="${flagUrl}" class="pin-flag" />
                            </div>
                            <div class="pin-stick"></div>
                            <div class="pin-base"></div>
                        </div>
                    `;
                    el.onclick = () => {
                        // @ts-ignore
                        setSelectedRaceId(d.raceId);
                    };
                    return el;
                }}
                htmlTransitionDuration={1000}
                htmlLat="lat"
                htmlLng="lng"

                onGlobeReady={handleGlobeReady}
                pointsMerge={false}
                animateIn={true}
            />
        </div>
    );
}

