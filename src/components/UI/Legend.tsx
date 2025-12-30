import './Legend.css';

export function Legend() {
    return (
        <div className="legend">
            <div className="legend-item">
                <span className="legend-dot purple" />
                <span className="legend-text">P1 (Pole/Win)</span>
            </div>
            <div className="legend-item">
                <span className="legend-dot green" />
                <span className="legend-text">Top 10 / Points</span>
            </div>
            <div className="legend-item">
                <span className="legend-dot yellow" />
                <span className="legend-text">Midfield (P11-15)</span>
            </div>
            <div className="legend-item">
                <span className="legend-dot red" />
                <span className="legend-text">Backmarker / DNF</span>
            </div>
        </div>
    );
}
