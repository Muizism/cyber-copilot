/**
 * Type definitions for the Cyber Co-Pilot Firefox extension
 */

export interface HttpRequest {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
  tabId: number;
}

export interface HttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  body?: string;
}

export interface HttpTransaction {
  id: string;
  request: HttpRequest;
  response?: HttpResponse;
  timestamp: number;
}

export interface VulnerabilityType {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface PayloadSuggestion {
  parameter_to_tamper: string;
  payload_string: string;
  description: string;
}

export interface VulnerabilityFinding {
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  payload_suggestions: PayloadSuggestion[];
}

export interface AnalysisResult {
  findings: VulnerabilityFinding[];
  analysis_time: number;
  model_used: string;
  auto_test_results?: AutoTestResult[];
}

export interface AutoTestResult {
  payload: PayloadSuggestion;
  request_sent: boolean;
  response_received: boolean;
  response_status?: number;
  response_body?: string;
  vulnerability_confirmed: boolean;
  test_timestamp: number;
}

export interface AnalysisRequest {
  role: string;
  task: string;
  constraints: string[];
  focus_vulnerabilities: string[];
  http_transaction: {
    request: {
      url: string;
      method: string;
      headers: Record<string, string>;
      body?: string;
    };
    response?: {
      status_code: number;
      headers: Record<string, string>;
      body?: string;
    };
  };
}

export interface ModelConfig {
  name: string;
  type: 'ollama' | 'gemini';
  endpoint?: string;
}