/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiCpu,
  FiFilePlus,
  FiFolder,
  FiGithub,
  FiMoon,
  FiSave,
  FiShield,
  FiSun,
} from 'react-icons/fi';
import type { RobotModelState } from '../hooks/useRobotModel';
import type { Theme } from '../hooks/useTheme';

interface HeaderProps {
  state: RobotModelState;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenFile: () => void;
  onSaveFile: () => void;
  onLoadSample: () => void;
  onVerify: () => void;
}

const ICON = 14;

export function Header({
  state,
  theme,
  onToggleTheme,
  onOpenFile,
  onSaveFile,
  onLoadSample,
  onVerify,
}: HeaderProps) {
  const { model, allDiagnostics, isVerifying } = state;
  const errorCount = allDiagnostics.filter((d: any) => d.severity === 2).length;
  const warningCount = allDiagnostics.filter((d: any) => d.severity === 1).length;
  const switchingToDark = theme === 'light';

  return (
    <header className="app-header">
      <div className="app-brand">
        <div className="app-brand-mark" aria-hidden="true">
          <span />
        </div>
        <div className="app-brand-text">
          <h1>691SIM</h1>
          <span>Circuit simulator</span>
        </div>
      </div>

      <div className="toolbar toolbar-actions">
        <button
          type="button"
          className="btn btn-theme"
          onClick={onToggleTheme}
          title={switchingToDark ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-label={switchingToDark ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {switchingToDark ? (
            <FiMoon size={ICON} aria-hidden="true" />
          ) : (
            <FiSun size={ICON} aria-hidden="true" />
          )}
          <span>{switchingToDark ? 'Dark' : 'Light'}</span>
        </button>
        <button type="button" className="btn btn-with-icon" onClick={() => state.newProject()}>
          <FiFilePlus size={ICON} aria-hidden="true" />
          <span>New</span>
        </button>
        <button type="button" className="btn btn-with-icon" onClick={onOpenFile}>
          <FiFolder size={ICON} aria-hidden="true" />
          <span>Open</span>
        </button>
        <button type="button" className="btn btn-with-icon" onClick={onSaveFile}>
          <FiSave size={ICON} aria-hidden="true" />
          <span>Save</span>
        </button>
        <button type="button" className="btn btn-with-icon" onClick={onLoadSample}>
          <FiCpu size={ICON} aria-hidden="true" />
          <span>Sample</span>
        </button>
        <button
          type="button"
          className="btn btn-primary btn-with-icon"
          onClick={onVerify}
          disabled={isVerifying}
        >
          {isVerifying ? (
            <span className="btn-loading">
              <span className="loading-pulse-dot" />
              Verifying
            </span>
          ) : (
            <>
              <FiShield size={ICON} aria-hidden="true" />
              <span>Verify</span>
            </>
          )}
        </button>
      </div>

      <div className="toolbar toolbar-status">
        <span className="badge badge-ok badge-project">{model.name}</span>
        {errorCount > 0 && (
          <span className="badge badge-error badge-with-icon">
            <FiAlertTriangle size={12} aria-hidden="true" />
            {errorCount} errors
          </span>
        )}
        {warningCount > 0 && (
          <span className="badge badge-warning badge-with-icon">
            <FiAlertTriangle size={12} aria-hidden="true" />
            {warningCount} warnings
          </span>
        )}
        {errorCount === 0 &&
          warningCount === 0 &&
          allDiagnostics.length === 0 &&
          !isVerifying && (
            <span className="badge badge-ok badge-with-icon">
              <FiCheckCircle size={12} aria-hidden="true" />
              Clear
            </span>
          )}
      </div>

      <a
        className="github-credit"
        href="https://github.com/team691/691SIM"
        target="_blank"
        rel="noopener noreferrer"
      >
        <FiGithub size={ICON} aria-hidden="true" />
        <span>GitHub</span>
      </a>
    </header>
  );
}
