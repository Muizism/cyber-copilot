/**
 * Background script for Firefox WebExtension - network monitoring and request interception
 */

import { HttpTransaction, HttpRequest, HttpResponse } from '../types';

// Static assets to ignore
const IGNORE_EXTENSIONS = [
  '.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.woff', '.woff2',
  '.ttf', '.eot', '.ico', '.map', '.webp', '.avif', '.bmp'
];

const IGNORE_TYPES = [
  'stylesheet', 'script', 'image', 'font', 'media', 'websocket'
];

// Maximum number of requests to store
const MAX_REQUESTS = 200;

/**
 * Check if a URL should be ignored based on extension or content type
 */
function shouldIgnoreRequest(url: string, type?: string): boolean {
  const urlLower = url.toLowerCase();
  
  // Check file extensions
  if (IGNORE_EXTENSIONS.some(ext => urlLower.includes(ext))) {
    return true;
  }
  
  // Check resource types
  if (type && IGNORE_TYPES.includes(type)) {
    return true;
  }
  
  // Ignore browser internal URLs
  if (urlLower.startsWith('moz-extension://') || 
      urlLower.startsWith('about:') || 
      urlLower.startsWith('chrome://') ||
      urlLower.startsWith('resource://')) {
    return true;
  }
  
  return false;
}

/**
 * Store HTTP transaction in browser storage
 */
async function storeTransaction(transaction: HttpTransaction) {
  try {
    const result = await browser.storage.local.get(['transactions']);
    const transactions: HttpTransaction[] = result.transactions || [];
    
    // Add new transaction at the beginning
    transactions.unshift(transaction);
    
    // Keep only the last MAX_REQUESTS transactions
    if (transactions.length > MAX_REQUESTS) {
      transactions.splice(MAX_REQUESTS);
    }
    
    await browser.storage.local.set({ transactions });
    
    // Notify popup if open
    try {
      browser.runtime.sendMessage({ type: 'NEW_TRANSACTION', transaction });
    } catch (e) {
      // Popup might not be open, ignore
    }
  } catch (error) {
    console.error('Failed to store transaction:', error);
  }
}

/**
 * Generate unique ID for requests
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Track pending requests
const pendingRequests = new Map<string, HttpRequest>();

/**
 * Handle request before sending
 */
browser.webRequest.onBeforeRequest.addListener(
  async (details) => {
    if (shouldIgnoreRequest(details.url, details.type)) {
      return;
    }

    // Check scope settings
    const settings = await browser.storage.local.get(['scopeDomain', 'isScopeEnabled', 'autoCapture']);
    
    if (settings.isScopeEnabled && settings.scopeDomain) {
      try {
        const url = new URL(details.url);
        const domain = url.hostname.toLowerCase();
        const scopeDomainLower = settings.scopeDomain.toLowerCase().trim();
        
        const matchesScope = domain === scopeDomainLower || 
                           domain.endsWith('.' + scopeDomainLower);
        
        if (!matchesScope) {
          return; // Skip requests outside scope
        }
      } catch {
        return; // Skip if URL parsing fails
      }
    }
    
    if (!settings.autoCapture) {
      return; // Skip if auto capture is disabled
    }

    const request: HttpRequest = {
      id: generateRequestId(),
      url: details.url,
      method: details.method,
      headers: {},
      body: details.requestBody ? JSON.stringify(details.requestBody) : undefined,
      timestamp: Date.now(),
      tabId: details.tabId
    };

    // Store request temporarily
    pendingRequests.set(`${details.requestId}`, request);
  },
  { urls: ['<all_urls>'] },
  ['requestBody']
);

/**
 * Capture request headers
 */
browser.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    const request = pendingRequests.get(`${details.requestId}`);
    if (request && details.requestHeaders) {
      const headers: Record<string, string> = {};
      details.requestHeaders.forEach(header => {
        headers[header.name] = header.value || '';
      });
      request.headers = headers;
      pendingRequests.set(`${details.requestId}`, request);
    }
  },
  { urls: ['<all_urls>'] },
  ['requestHeaders']
);

/**
 * Handle completed requests
 */
browser.webRequest.onCompleted.addListener(
  async (details) => {
    const request = pendingRequests.get(`${details.requestId}`);
    if (!request) return;

    // Clean up pending request
    pendingRequests.delete(`${details.requestId}`);

    if (shouldIgnoreRequest(details.url, details.type)) {
      return;
    }

    const response: HttpResponse = {
      statusCode: details.statusCode,
      headers: {}
    };

    // Capture response headers
    if (details.responseHeaders) {
      details.responseHeaders.forEach(header => {
        response.headers[header.name] = header.value || '';
      });
    }

    const transaction: HttpTransaction = {
      id: request.id,
      request,
      response,
      timestamp: Date.now()
    };

    await storeTransaction(transaction);
  },
  { urls: ['<all_urls>'] },
  ['responseHeaders']
);

/**
 * Handle failed requests
 */
browser.webRequest.onErrorOccurred.addListener(
  async (details) => {
    const request = pendingRequests.get(`${details.requestId}`);
    if (request) {
      pendingRequests.delete(`${details.requestId}`);
      
      if (!shouldIgnoreRequest(details.url, details.type)) {
        const transaction: HttpTransaction = {
          id: request.id,
          request,
          timestamp: Date.now()
        };
        
        await storeTransaction(transaction);
      }
    }
  },
  { urls: ['<all_urls>'] }
);

// Initialize storage
browser.runtime.onInstalled.addListener(async () => {
  await browser.storage.local.set({ 
    transactions: [],
    selectedVulnerabilities: ['SQLi', 'XSS', 'IDOR'],
    ollamaModels: []
  });
  
  console.log('Cyber Co-Pilot Firefox extension installed');
});

// Handle messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CLEAR_TRANSACTIONS') {
    browser.storage.local.set({ transactions: [] });
    sendResponse({ success: true });
  }
  return true;
});

console.log('Cyber Co-Pilot background script loaded for Firefox');