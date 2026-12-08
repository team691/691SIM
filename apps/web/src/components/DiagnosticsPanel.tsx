import { Severity, type Diagnostic } from '@691sim/core';
import { FiActivity, FiAlertTriangle, FiCheckCircle, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import type { RobotModelState } from '../hooks/useRobotModel';
import { SEVERITY_NAMES } from '../utils/labels';
import { LoadingPulse, LoadingSkeleton } from './LoadingSkeleton';

interface DiagnosticsPanelProps {
  state: RobotModelState;
  collapsed: boolean;
  onToggle: () => void;
}

function severityClass(severity: Severity): string {
  switch (severity) {
    case Severity.ERROR:
      return 'badge-error';
    case Severity.WARNING:
      return 'badge-warning';
    default:
      return 'badge-info';
  }
}

export function DiagnosticsPanel({ state, collapsed, onToggle }: DiagnosticsPanelProps) {
  const { allDiagnostics, focusDiagnostic, isVerifying, verifyProgress } = state;
  const { diagnostics, hasErrors } = {
    diagnostics: allDiagnostics,
    hasErrors: allDiagnostics.some((d: Diagnostic) => d.severity === 2),
  };

  const grouped = [
    Severity.ERROR,
    Severity.WARNING,
    Severity.INFO,
  ].map((severity) => ({
    severity,
    items: diagnostics.filter((d: Diagnostic) => d.severity === severity),
  }));

  const statusBadge = isVerifying ? (
    <span className="badge badge-info badge-with-icon">
      <FiActivity size={12} aria-hidden="true" />
      Running…
    </span>
  ) : hasErrors ? (
    <span className="badge badge-error badge-with-icon">
      <FiAlertTriangle size={12} aria-hidden="true" />
      Failed
    </span>
  ) : diagnostics.length > 0 ? (
    <span className="badge badge-warning badge-with-icon">
      <FiAlertTriangle size={12} aria-hidden="true" />
      Warnings
    </span>
  ) : (
    <span className="badge badge-ok badge-with-icon">
      <FiCheckCircle size={12} aria-hidden="true" />
      OK
    </span>
  );

  return (
    <section className={`app-bottom diagnostics-panel ${collapsed ? 'collapsed' : ''}`}>
      <button type="button" className="panel-header diagnostics-header collapsible-header" onClick={onToggle}>
        <span className="collapse-chevron" aria-hidden="true">
          {collapsed ? <FiChevronRight size={14} /> : <FiChevronDown size={14} />}
        </span>
        <span>Diagnostics</span>
        <span className="diagnostics-status">{statusBadge}</span>
      </button>

      {!collapsed && (
        <>
          {isVerifying && (
            <>
              <div className="verify-progress-wrap">
                <div className="verify-progress-bar" style={{ width: `${verifyProgress}%` }} />
              </div>
              <div className="diagnostics-loading">
                <LoadingPulse label="Running verification checks…" />
                <LoadingSkeleton lines={4} />
              </div>
            </>
          )}

          <div className="panel-content diagnostics-content">
            {isVerifying ? null : diagnostics.length === 0 ? (
              <div className="empty-state diagnostics-empty">
                Run Verify to check robot wiring
              </div>
            ) : (
              grouped.map(
                ({ severity, items }) =>
                  items.length > 0 && (
                    <div key={severity} className="diagnostic-group">
                      <div className="diagnostic-group-title">
                        {SEVERITY_NAMES[severity]} ({items.length})
                      </div>
                      {items.map((diag: Diagnostic) => (
                        <button
                          key={diag.id}
                          type="button"
                          className="list-item"
                          onClick={() => focusDiagnostic(diag.deviceIds, diag.connectionIds)}
                        >
                          <span className={`badge ${severityClass(diag.severity)}`}>
                            {diag.code ?? SEVERITY_NAMES[diag.severity]}
                          </span>{' '}
                          {diag.message}
                          {(diag.deviceIds?.length ?? 0) > 0 && (
                            <small>Devices: {diag.deviceIds!.join(', ')}</small>
                          )}
                        </button>
                      ))}
                    </div>
                  ),
              )
            )}
          </div>
        </>
      )}
    </section>
  );
}
