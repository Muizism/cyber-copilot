import React from 'react';
import { HttpTransaction } from '../types';
import { aiService } from '../services/aiService';

interface RequestDetailProps {
  transaction: HttpTransaction | null;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  analysisResult?: any;
}

/**
 * Component to display detailed information about a selected HTTP request
 */
export function RequestDetail({ transaction, onAnalyze, isAnalyzing, analysisResult }: RequestDetailProps) {
  const [isAutoTesting, setIsAutoTesting] = React.useState(false);

  const handleAutoTest = async () => {
    if (!transaction || !analysisResult?.findings?.length) return;
    
    setIsAutoTesting(true);
    try {
      console.log('Starting auto-test for', analysisResult.findings.length, 'findings');
      // Auto-test each payload suggestion
      for (const finding of analysisResult.findings) {
        for (const payload of finding.payload_suggestions) {
          await testPayload(transaction, payload);
          // Add small delay between requests
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
    } catch (error) {
      console.error('Auto-testing failed:', error);
    } finally {
      setIsAutoTesting(false);
    }
  };

  const testPayload = async (transaction: HttpTransaction, payload: any) => {
    try {
      console.log('Testing payload:', payload.payload_string, 'on parameter:', payload.parameter_to_tamper);
      // Create modified request with payload
      const modifiedRequest = { ...transaction.request };
      
      // Apply payload to the specified parameter
      if (payload.parameter_to_tamper && payload.payload_string) {
        const url = new URL(modifiedRequest.url);
        
        // Check if parameter is in URL params
        if (url.searchParams.has(payload.parameter_to_tamper)) {
          url.searchParams.set(payload.parameter_to_tamper, payload.payload_string);
          modifiedRequest.url = url.toString();
        }
        // Check if parameter is in body (for POST requests)
        else if (modifiedRequest.body) {
          try {
            const bodyData = JSON.parse(modifiedRequest.body);
            if (bodyData[payload.parameter_to_tamper] !== undefined) {
              bodyData[payload.parameter_to_tamper] = payload.payload_string;
              modifiedRequest.body = JSON.stringify(bodyData);
            }
          } catch {
            // If body is not JSON, try form data
            const formData = new URLSearchParams(modifiedRequest.body);
            if (formData.has(payload.parameter_to_tamper)) {
              formData.set(payload.parameter_to_tamper, payload.payload_string);
              modifiedRequest.body = formData.toString();
            }
          }
        }
      }
      
      // Send the modified request
      const response = await fetch(modifiedRequest.url, {
        method: modifiedRequest.method,
        headers: modifiedRequest.headers,
        mode: 'cors',
        body: modifiedRequest.method !== 'GET' ? modifiedRequest.body : undefined,
      });
      
      console.log(`Payload test result for ${payload.parameter_to_tamper}:`, {
        status: response.status,
        payload: payload.payload_string
      });
      
    } catch (error) {
      console.log('Payload test failed for', payload.parameter_to_tamper, ':', error);
    }
  };
  
  if (!transaction) {
    return (
      <div className="request-detail empty">
        <div className="empty-state">
          <h3>No Request Selected</h3>
          <p>Select a request from the list to view its details and perform security analysis.</p>
        </div>
      </div>
    );
  }

  const { request, response } = transaction;

  const formatHeaders = (headers: Record<string, string>) => {
    return Object.entries(headers).map(([key, value]) => (
      <div key={key} className="header-item">
        <span className="header-key">{key}:</span>
        <span className="header-value">{value}</span>
      </div>
    ));
  };

  const formatBody = (body: string | undefined) => {
    if (!body) return 'No body content';
    
    try {
      // Try to parse and format JSON
      const parsed = JSON.parse(body);
      return JSON.stringify(parsed, null, 2);
    } catch {
      // Return as-is if not JSON
      return body;
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Simple feedback - you could enhance this with a toast notification
      console.log(`${label} copied to clipboard`);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  return (
    <div className="request-detail">
      <div className="request-detail-header">
        <div className="request-title">
          <h3>Request Details</h3>
          <div className="action-buttons">
            <button 
              className={`analyze-btn ${isAnalyzing ? 'analyzing' : ''}`}
              onClick={onAnalyze}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <span className="spinner"></span>
                  Analyzing...
                </>
              ) : (
                'Analyze with AI'
              )}
            </button>
            {analysisResult?.findings?.length > 0 && (
              <button 
                className={`analyze-btn ${isAutoTesting ? 'analyzing' : ''}`}
                onClick={handleAutoTest}
                disabled={isAutoTesting}
                style={{ backgroundColor: '#f59e0b' }}
              >
                {isAutoTesting ? (
                  <>
                    <span className="spinner"></span>
                    Testing...
                  </>
                ) : (
                  'Auto Test Payloads'
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="request-sections">
        {/* Request Section */}
        <div className="request-section">
          <div className="section-header">
            <h4>Request</h4>
            <button 
              className="copy-btn"
              onClick={() => copyToClipboard(
                `${request.method} ${request.url}\n${Object.entries(request.headers).map(([k,v]) => `${k}: ${v}`).join('\n')}\n\n${request.body || ''}`,
                'Request'
              )}
              title="Copy request to clipboard"
            >
              Copy
            </button>
          </div>
          
          <div className="detail-group">
            <label>Method & URL:</label>
            <div className="method-url">
              <span className="method">{request.method}</span>
              <span className="url">{request.url}</span>
            </div>
          </div>

          <div className="detail-group">
            <label>Headers:</label>
            <div className="headers-container">
              {formatHeaders(request.headers)}
            </div>
          </div>

          {request.body && (
            <div className="detail-group">
              <label>Body:</label>
              <pre className="body-content">{formatBody(request.body)}</pre>
            </div>
          )}
        </div>

        {/* Response Section */}
        {response && (
          <div className="response-section">
            <div className="section-header">
              <h4>Response</h4>
              <button 
                className="copy-btn"
                onClick={() => copyToClipboard(
                  `Status: ${response.statusCode}\n${Object.entries(response.headers).map(([k,v]) => `${k}: ${v}`).join('\n')}\n\n${response.body || ''}`,
                  'Response'
                )}
                title="Copy response to clipboard"
              >
                Copy
              </button>
            </div>
            
            <div className="detail-group">
              <label>Status Code:</label>
              <span className={`status-code status-${Math.floor(response.statusCode / 100)}xx`}>
                {response.statusCode}
              </span>
            </div>

            <div className="detail-group">
              <label>Headers:</label>
              <div className="headers-container">
                {formatHeaders(response.headers)}
              </div>
            </div>

            {response.body && (
              <div className="detail-group">
                <label>Body:</label>
                <pre className="body-content">{formatBody(response.body)}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}