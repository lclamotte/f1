import { useEffect, useRef } from 'react';
import { useF1Store, TIMELINE_STEPS } from '../../store/f1Store';
import './Timeline.css';

export function Timeline() {
    const {
        isReplayActive,
        toggleReplay,
        replayStep,
        setReplayStep,
        replaySpeed,
        setReplaySpeed,
        selectedDriver
    } = useF1Store();

    const intervalRef = useRef<number | null>(null);

    // Handle replay animation
    useEffect(() => {
        if (isReplayActive) {
            intervalRef.current = window.setInterval(() => {
                setReplayStep((replayStep + 1) % TIMELINE_STEPS.length);
            }, 2000 / replaySpeed);
        } else if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isReplayActive, replayStep, replaySpeed, setReplayStep]);

    if (!selectedDriver) {
        return null;
    }

    const currentStep = TIMELINE_STEPS[replayStep];
    const progress = ((replayStep + 1) / TIMELINE_STEPS.length) * 100;

    return (
        <div className="timeline">
            <div className="timeline-controls">
                <button
                    className="timeline-play-btn"
                    onClick={toggleReplay}
                    aria-label={isReplayActive ? 'Pause' : 'Play'}
                >
                    {isReplayActive ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <rect x="6" y="4" width="4" height="16" rx="1" />
                            <rect x="14" y="4" width="4" height="16" rx="1" />
                        </svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    )}
                </button>

                <div className="timeline-track">
                    <div className="timeline-progress" style={{ width: `${progress}%` }} />
                    <div className="timeline-steps">
                        {TIMELINE_STEPS.map((step, index) => (
                            <button
                                key={step}
                                className={`timeline-step ${index <= replayStep ? 'active' : ''}`}
                                onClick={() => setReplayStep(index)}
                                title={step.replace('_', ' ')}
                            />
                        ))}
                    </div>
                </div>

                <button
                    className={`timeline-speed-btn ${replaySpeed === 2 ? 'fast' : ''}`}
                    onClick={() => setReplaySpeed(replaySpeed === 1 ? 2 : 1)}
                >
                    {replaySpeed}x
                </button>
            </div>

            <div className="timeline-label">
                {currentStep.replace('_', ' ').replace('Final', '')}
            </div>
        </div>
    );
}
