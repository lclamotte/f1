import { F1Globe } from './components/Globe/F1Globe';
import { DriverSelector } from './components/UI/DriverSelector';
import { ModeToggle } from './components/UI/ModeToggle';
import { RaceList } from './components/UI/RaceList';
import { Timeline } from './components/UI/Timeline';
import { Legend } from './components/UI/Legend';
import { TrackOverlay } from './components/Track/TrackOverlay';
import { useF1Store } from './store/f1Store';
import './App.css';

function App() {
  const { isLoading, selectedDriver, viewMode } = useF1Store();

  return (
    <div className="app">
      {/* Globe Background */}
      <F1Globe />

      {/* Track Overlay - shown when viewing a specific track */}
      {viewMode === 'track' && <TrackOverlay />}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <span className="loading-text">Loading F1 Data...</span>
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <h1 className="header-title">F1 Apex Globe</h1>
          <span className="header-season">2024 Season</span>
        </div>
      </header>

      {/* Left Sidebar - Controls */}
      <aside className="sidebar sidebar-left glass-strong">
        <DriverSelector />
        <ModeToggle />
        <div className="sidebar-divider" />
        <RaceList />
      </aside>

      {/* Right Sidebar - Legend */}
      <aside className="sidebar sidebar-right">
        <Legend />
      </aside>

      {/* Bottom Timeline */}
      {selectedDriver && (
        <footer className="app-footer">
          <Timeline />
        </footer>
      )}
    </div>
  );
}

export default App;

