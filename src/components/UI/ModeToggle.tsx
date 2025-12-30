import { useF1Store } from '../../store/f1Store';
import './ModeToggle.css';

export function ModeToggle() {
    const { mode, setMode } = useF1Store();

    return (
        <div className="mode-toggle">
            <label className="toggle-label">Session</label>
            <div className="toggle-container">
                <button
                    className={`toggle-option ${mode === 'qualifying' ? 'active' : ''}`}
                    onClick={() => setMode('qualifying')}
                >
                    <span className="toggle-icon">🏁</span>
                    Qualifying
                </button>
                <button
                    className={`toggle-option ${mode === 'race' ? 'active' : ''}`}
                    onClick={() => setMode('race')}
                >
                    <span className="toggle-icon">🏎️</span>
                    Race
                </button>
                <div
                    className="toggle-indicator"
                    style={{ transform: mode === 'race' ? 'translateX(100%)' : 'translateX(0)' }}
                />
            </div>
        </div>
    );
}
