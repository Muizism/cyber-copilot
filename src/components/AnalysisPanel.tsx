import React, { useState, useEffect } from 'react';
import { AnalysisResult, VulnerabilityFinding } from '../types';

interface AnalysisPanelProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
}

/**
 * Component to display AI analysis results
 */
export function AnalysisPanel({ result, isAnalyzing }: AnalysisPanelProps) {
  if (isAnalyzing) {
    return (
      <div className="analysis-panel analyzing">
        <div className="analysis-header">
          <h3>AI Security Analysis</h3>
        </div>
        <div className="analyzing-state">
          <div className="spinner-large"></div>
          <p>Analyzing request for vulnerabilities...</p>
          <p className="analyzing-note">This may take a few moments while the AI processes the HTTP transaction.</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="analysis-panel empty">
        <div className="empty-state">
          <h3>AI Security Analysis</h3>
          <p>Select a request and click "Analyze with AI" to identify potential vulnerabilities and get testing suggestions.</p>
          <div className="analysis-features">
            <ul>
              <li>🔍 Automated vulnerability detection</li>
              <li>🎯 Context-aware payload suggestions</li>
              <li>📊 Risk assessment and prioritization</li>
              <li>🛡️ Professional security testing guidance</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const getSeverityColor = (severity: string) => {
    const colors = {
      'low': '#10b981',
      'medium': '#f59e0b', 
      'high': '#ef4444',
      'critical': '#dc2626'
    };
    return colors[severity as keyof typeof colors] || '#6b7280';
  };

  const getSeverityIcon = (severity: string) => {
    const icons = {
      'low': '🔵',
      'medium': '🟡',
      'high': '🟠', 
      'critical': '🔴'
    };
    return icons[severity as keyof typeof icons] || '⚪';
  };

  const copyPayload = async (payload: string) => {
    try {
      await navigator.clipboard.writeText(payload);
      console.log('Payload copied to clipboard');
    } catch (error) {
      console.error('Failed to copy payload:', error);
    }
  };

  return (
    <div className="analysis-panel">
      <div className="analysis-header">
        <h3>AI Security Analysis</h3>
        <div className="analysis-meta">
          <span className="model-used">Model: {result.model_used}</span>
          <span className="analysis-time">Time: {result.analysis_time}ms</span>
        </div>
      </div>

      <div className="analysis-content">
        {result.findings.length === 0 ? (
          <div className="no-findings">
            <div className="no-findings-icon">✅</div>
            <h4>No Vulnerabilities Detected</h4>
            <p>The AI analysis didn't identify any obvious security issues with this request based on the selected vulnerability types.</p>
            <p className="note">Consider expanding your vulnerability selection or testing with different parameters.</p>
          </div>
        ) : (
          <div className="findings">
            <div className="findings-summary">
              <h4>Found {result.findings.length} Potential Issue{result.findings.length !== 1 ? 's' : ''}</h4>
            </div>
            
            {result.findings.map((finding, index) => (
              <div key={index} className="finding">
                <div className="finding-header">
                  <div className="finding-title">
                    <span className="severity-icon">
                      {getSeverityIcon(finding.severity)}
                    </span>
                    <h5>{finding.name}</h5>
                    <span 
                      className="severity-badge"
                      style={{ 
                        backgroundColor: getSeverityColor(finding.severity),
                        color: 'white'
                      }}
                    >
                      {finding.severity.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                <div className="finding-content">
                  <div className="finding-description">
                    <p>{finding.description}</p>
                  </div>
                  
                  {finding.payload_suggestions.length > 0 && (
                    <div className="payload-suggestions">
                      <h6>Suggested Test Payloads:</h6>
                      <div className="payloads">
                        {finding.payload_suggestions.map((payload, payloadIndex) => (
                          <div key={payloadIndex} className="payload-item">
                            <div className="payload-header">
                              <span className="parameter">
                                Target: <code>{payload.parameter_to_tamper}</code>
                              </span>
                              <button 
                                className="copy-payload-btn"
                                onClick={() => copyPayload(payload.payload_string)}
                                title="Copy payload to clipboard"
                              >
                                Copy
                              </button>
                            </div>
                            <div className="payload-content">
                              <code className="payload-string">{payload.payload_string}</code>
                            </div>
                            {payload.description && (
                              <div className="payload-description">
                                {payload.description}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}