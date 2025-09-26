import React, { useState, useEffect } from 'react';
import { HttpTransaction } from '../types';

interface AdvancedFeaturesProps {
  transactions: HttpTransaction[];
}

/**
 * Advanced features component for enhanced security testing
 */
export function AdvancedFeatures({ transactions }: AdvancedFeaturesProps) {
  const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'burp'>('json');
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const exportTransactions = async () => {
    if (selectedTransactions.length === 0) return;
    
    setIsExporting(true);
    try {
      const transactionsToExport = transactions.filter(t => 
        selectedTransactions.includes(t.id)
      );
      
      let exportData: string;
      let filename: string;
      let mimeType: string;
      
      switch (exportFormat) {
        case 'json':
          exportData = JSON.stringify(transactionsToExport, null, 2);
          filename = 'http_transactions.json';
          mimeType = 'application/json';
          break;
          
        case 'csv':
          const csvHeaders = 'Method,URL,Status,Timestamp\n';
          const csvRows = transactionsToExport.map(t => 
            `${t.request.method},"${t.request.url}",${t.response?.statusCode || 'N/A'},${new Date(t.timestamp).toISOString()}`
          ).join('\n');
          exportData = csvHeaders + csvRows;
          filename = 'http_transactions.csv';
          mimeType = 'text/csv';
          break;
          
        case 'burp':
          // Export in Burp Suite compatible format
          exportData = transactionsToExport.map(t => {
            const request = `${t.request.method} ${new URL(t.request.url).pathname}${new URL(t.request.url).search} HTTP/1.1\n` +
              `Host: ${new URL(t.request.url).hostname}\n` +
              Object.entries(t.request.headers).map(([k, v]) => `${k}: ${v}`).join('\n') +
              (t.request.body ? `\n\n${t.request.body}` : '');
            
            const response = t.response ? 
              `HTTP/1.1 ${t.response.statusCode}\n` +
              Object.entries(t.response.headers).map(([k, v]) => `${k}: ${v}`).join('\n') +
              (t.response.body ? `\n\n${t.response.body}` : '') : '';
            
            return `=== REQUEST ===\n${request}\n\n=== RESPONSE ===\n${response}\n\n`;
          }).join('\n');
          filename = 'http_transactions.txt';
          mimeType = 'text/plain';
          break;
          
        default:
          return;
      }
      
      // Create and download file
      const blob = new Blob([exportData], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const generateReport = () => {
    const report = {
      summary: {
        total_requests: transactions.length,
        unique_domains: new Set(transactions.map(t => new URL(t.request.url).hostname)).size,
        methods: transactions.reduce((acc, t) => {
          acc[t.request.method] = (acc[t.request.method] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        status_codes: transactions.reduce((acc, t) => {
          if (t.response) {
            acc[t.response.statusCode] = (acc[t.response.statusCode] || 0) + 1;
          }
          return acc;
        }, {} as Record<number, number>)
      },
      security_insights: {
        potential_sensitive_endpoints: transactions.filter(t => 
          t.request.url.includes('admin') || 
          t.request.url.includes('api') || 
          t.request.url.includes('login')
        ).length,
        post_requests: transactions.filter(t => t.request.method === 'POST').length,
        error_responses: transactions.filter(t => 
          t.response && t.response.statusCode >= 400
        ).length
      }
    };
    
    const reportJson = JSON.stringify(report, null, 2);
    const blob = new Blob([reportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'security_report.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="advanced-features">
      <div className="feature-section">
        <h4>Export Transactions</h4>
        <div className="export-controls">
          <select 
            value={exportFormat} 
            onChange={(e) => setExportFormat(e.target.value as any)}
            className="format-select"
          >
            <option value="json">JSON Format</option>
            <option value="csv">CSV Format</option>
            <option value="burp">Burp Suite Format</option>
          </select>
          
          <button 
            onClick={exportTransactions}
            disabled={selectedTransactions.length === 0 || isExporting}
            className="export-btn"
          >
            {isExporting ? 'Exporting...' : `Export ${selectedTransactions.length} Selected`}
          </button>
        </div>
      </div>
      
      <div className="feature-section">
        <h4>Security Report</h4>
        <button onClick={generateReport} className="report-btn">
          Generate Security Report
        </button>
      </div>
      
      <div className="feature-section">
        <h4>Bulk Selection</h4>
        <div className="bulk-controls">
          <button 
            onClick={() => setSelectedTransactions(transactions.map(t => t.id))}
            className="select-all-btn"
          >
            Select All
          </button>
          <button 
            onClick={() => setSelectedTransactions([])}
            className="clear-selection-btn"
          >
            Clear Selection
          </button>
        </div>
      </div>
    </div>
  );
}