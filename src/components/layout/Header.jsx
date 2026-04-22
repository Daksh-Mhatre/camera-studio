import styles from './Header.module.css';
import { GRID_MODES } from '../../constants';

const GRID_ICONS = {
  [GRID_MODES.NONE]:   '⬜',
  [GRID_MODES.THIRDS]: '⊞',
  [GRID_MODES.SQUARE]: '⊟',
  [GRID_MODES.CENTER]: '⊕',
  [GRID_MODES.GOLDEN]: '⊛',
};
const GRID_CYCLE = [GRID_MODES.NONE, GRID_MODES.THIRDS, GRID_MODES.SQUARE, GRID_MODES.CENTER, GRID_MODES.GOLDEN];

const GRID_NAMES = {
  [GRID_MODES.NONE]:   'No grid',
  [GRID_MODES.THIRDS]: 'Rule of thirds',
  [GRID_MODES.SQUARE]: 'Square grid',
  [GRID_MODES.CENTER]: 'Center cross',
  [GRID_MODES.GOLDEN]: 'Golden ratio',
};

export default function Header({
  activePanel, onPanelChange,
  gridMode, onGridCycle,
  showHistogram, onHistogramToggle,
  showLevelIndicator, onLevelToggle,
  showMetadata, onMetadataToggle,
  onFullscreen, isFullscreen,
  captureCount,
}) {
  return (
    <header className={styles.header}>
      {/* Logo */}
      <div className={styles.logo} aria-label="Camera Studio">
        <span className={styles.logoMark}>◉</span>
        <span className={styles.logoText}>Studio</span>
      </div>

      {/* Mode tabs */}
      <nav className={styles.tabs} role="tablist" aria-label="Control panels">
        {[
          { id: 'camera',      label: 'Camera'  },
          { id: 'video',       label: 'Video'   },
          { id: 'adjustments', label: 'Edit'    },
          { id: 'gallery',     label: captureCount ? `Gallery · ${captureCount}` : 'Gallery' },
        ].map(tab => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activePanel === tab.id ? styles.activeTab : ''}`}
            onClick={() => onPanelChange(tab.id)}
            role="tab"
            aria-selected={activePanel === tab.id}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* HUD overlay toggles */}
      <div className={styles.hudControls} role="toolbar" aria-label="HUD overlays">
        <HudBtn
          active={gridMode !== GRID_MODES.NONE}
          onClick={onGridCycle}
          title={`Grid: ${GRID_NAMES[gridMode]} (G)`}
          aria={`Grid overlay: ${GRID_NAMES[gridMode]}`}
        >
          {GRID_ICONS[gridMode]}
        </HudBtn>

        <HudBtn active={showHistogram} onClick={onHistogramToggle} title="Histogram (H)" aria="Toggle histogram">
          ▊
        </HudBtn>

        <HudBtn active={showLevelIndicator} onClick={onLevelToggle} title="Level indicator" aria="Toggle level indicator">
          ⟺
        </HudBtn>

        <HudBtn active={showMetadata} onClick={onMetadataToggle} title="Metadata overlay" aria="Toggle metadata overlay">
          ⓘ
        </HudBtn>

        <div className={styles.sep} />

        <HudBtn onClick={onFullscreen} title={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'} aria={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
          {isFullscreen ? '⊡' : '⊞'}
        </HudBtn>
      </div>
    </header>
  );
}

function HudBtn({ children, active, onClick, title, aria }) {
  return (
    <button
      className={`${styles.hudBtn} ${active ? styles.hudActive : ''}`}
      onClick={onClick}
      title={title}
      aria-label={aria}
      aria-pressed={active ?? undefined}
    >
      {children}
    </button>
  );
}
