import React, { useEffect, useState } from 'react';
import { HttpTransaction } from '../types';
import { useBrowserStorage } from '../hooks/useChromeStorage';
import { AdvancedFeatures } from './AdvancedFeatures';

interface RequestListProps {
  selectedRequestId: string | null;
  onRequestSelect: (request: HttpTransaction) => void;
}

/**
 * Component to display list of captured HTTP requests
 */
export function RequestList({ selectedRequestId, onRequestSelect }: RequestListProps) {
  const { value: transactions, loading } = useBrowserStorage<HttpTransaction[]>('transactions', []);
  const [filter, setFilter] = useState('');
  const [scopeDomain, setScopeDomain] = useState('');
  const [isScopeEnabled, setIsScopeEnabled] = useState(false);
  const [autoCapture, setAutoCapture] = useState(true);

  // Load scope settings from storage
  useEffect(() => {
    browser.storage.local.get(['scopeDomain', 'isScopeEnabled', 'autoCapture']).then(result => {
      if (result.scopeDomain) setScopeDomain(result.scopeDomain);
      if (result.isScopeEnabled !== undefined) setIsScopeEnabled(result.isScopeEnabled);
      if (result.autoCapture !== undefined) setAutoCapture(result.autoCapture);
    });
  }, []);

  // Save scope settings to storage
  useEffect(() => {
    browser.storage.local.set({ scopeDomain, isScopeEnabled, autoCapture });
  }, [scopeDomain, isScopeEnabled, autoCapture]);

  // Filter transactions based on search term
  const filteredTransactions = transactions.filter(transaction => {
    // Apply text filter
    const matchesFilter = transaction.request.url.toLowerCase().includes(filter.toLowerCase()) ||
      transaction.request.method.toLowerCase().includes(filter.toLowerCase());
    
    // Apply scope filter if enabled
    if (isScopeEnabled && scopeDomain.trim()) {
      try {
        const url = new URL(transaction.request.url);
        const domain = url.hostname.toLowerCase();
        const scopeDomainLower = scopeDomain.toLowerCase().trim();
        
        // Check if domain matches or is a subdomain of the scope
        const matchesScope = domain === scopeDomainLower || 
                           domain.endsWith('.' + scopeDomainLower);
        
        return matchesFilter && matchesScope;
      } catch {
        // If URL parsing fails, exclude the request when scope is enabled
        return false;
      }
    }
    
    return matchesFilter;
  });

  const clearTransactions = async () => {
    try {
      await browser.runtime.sendMessage({ type: 'CLEAR_TRANSACTIONS' });
    } catch (error) {
      console.error('Failed to clear transactions:', error);
    }
  };

  const toggleScope = () => {
    setIsScopeEnabled(!isScopeEnabled);
  };

  const extractDomainFromUrl = (url: string): string => {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  };

  const getUniqueDomains = (): string[] => {
    const domains = new Set<string>();
    transactions.forEach(transaction => {
      const domain = extractDomainFromUrl(transaction.request.url);
      if (domain) {
        domains.add(domain);
      }
    });
    return Array.from(domains).sort();
  };
  const getMethodColor = (method: string) => {
    const colors = {
      'GET': '#10b981',
      'POST': '#3b82f6',
      'PUT': '#f59e0b',
      'DELETE': '#ef4444',
      'PATCH': '#8b5cf6',
      'OPTIONS': '#6b7280',
      'HEAD': '#6b7280'
    };
    return colors[method as keyof typeof colors] || '#6b7280';
  };

  const formatUrl = (url: string) => {
    try {
      const urlObj = new URL(url);
      const pathAndQuery = urlObj.pathname + urlObj.search;
      return pathAndQuery.length > 50 ? pathAndQuery.substring(0, 47) + '...' : pathAndQuery;
    } catch {
      return url.length > 50 ? url.substring(0, 47) + '...' : url;
    }
  };

  const getStatusColor = (statusCode?: number) => {
    if (!statusCode) return '#6b7280';
    
    if (statusCode >= 200 && statusCode < 300) return '#10b981';
    if (statusCode >= 300 && statusCode < 400) return '#f59e0b';
    if (statusCode >= 400 && statusCode < 500) return '#ef4444';
    if (statusCode >= 500) return '#dc2626';
    
    return '#6b7280';
  };

  if (loading) {
    return (
      <div className="request-list loading">
        <div className="loading-spinner">Loading requests...</div>
      </div>
    );
  }

  return (
    <div className="request-list">
      <div className="request-list-header">
        <h3 className="section-title">HTTP Requests ({transactions.length})</h3>
        <div className="request-controls">
          <div className="request-controls-row">
            <input
              type="text"
              placeholder="Filter requests..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-input"
            />
            <button 
              className="clear-btn"
              onClick={clearTransactions}
              title="Clear all requests"
            >
              Clear
            </button>
          </div>
          
          <div className="scope-controls">
            <input
              type="text"
              placeholder="Domain scope (e.g., example.com)"
              value={scopeDomain}
              onChange={(e) => setScopeDomain(e.target.value)}
              className="scope-input"
              list="domain-suggestions"
            />
            <datalist id="domain-suggestions">
              {getUniqueDomains().map(domain => (
                <option key={domain} value={domain} />
              ))}
            </datalist>
            <button 
              className={`scope-toggle ${isScopeEnabled ? 'active' : ''}`}
              onClick={toggleScope}
              title={isScopeEnabled ? 'Disable domain scope' : 'Enable domain scope'}
            >
              {isScopeEnabled ? 'Scope ON' : 'Scope OFF'}
            </button>
            <button 
              className={`scope-toggle ${autoCapture ? 'active' : ''}`}
              onClick={() => setAutoCapture(!autoCapture)}
              title={autoCapture ? 'Disable auto capture' : 'Enable auto capture'}
            >
              {autoCapture ? 'Auto ON' : 'Auto OFF'}
            </button>
          </div>
          
          {isScopeEnabled && scopeDomain && (
            <div className="scope-status">
              Filtering by domain: {scopeDomain}
            </div>
          )}
        </div>
      </div>

      <div className="request-items">
        {filteredTransactions.length === 0 ? (
          <div className="no-requests">
            {transactions.length === 0 ? (
              <p>No requests captured yet. Browse to a website to start monitoring.</p>
            ) : isScopeEnabled && scopeDomain ? (
              <p>No requests match the current scope: {scopeDomain}</p>
            ) : (
              <p>No requests match the current filter.</p>
            )}
          </div>
        ) : (
          filteredTransactions.map(transaction => (
            <div
              key={transaction.id}
              className={`request-item ${selectedRequestId === transaction.id ? 'selected' : ''}`}
              onClick={() => onRequestSelect(transaction)}
            >
              <div className="request-summary">
                <div className="method-status">
                  <span 
                    className="method-badge"
                    style={{ backgroundColor: getMethodColor(transaction.request.method) }}
                  >
                    {transaction.request.method}
                  </span>
                  {transaction.response && (
                    <span 
                      className="status-badge"
                      style={{ color: getStatusColor(transaction.response.statusCode) }}
                    >
                      {transaction.response.statusCode}
                    </span>
                  )}
                </div>
                <div className="request-details">
                  <div className="url" title={transaction.request.url}>
                    {formatUrl(transaction.request.url)}
                  </div>
                  <div className="timestamp">
                    {new Date(transaction.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      <AdvancedFeatures transactions={transactions} />
    </div>
  );
}