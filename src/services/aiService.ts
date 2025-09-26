import { AnalysisRequest, AnalysisResult, HttpTransaction } from '../types';

/**
 * Service for interacting with AI models (Ollama and Gemini)
 */

interface OllamaModel {
  name: string;
  size: number;
  digest: string;
  details: {
    format: string;
    family: string;
    families: string[];
    parameter_size: string;
    quantization_level: string;
  };
}

interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

class AIService {
  private ollamaEndpoint: string;
  private geminiApiKey: string | null;

  constructor() {
    this.ollamaEndpoint = import.meta.env.VITE_OLLAMA_ENDPOINT || '/api/ollama';
    this.geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || null;
  }

  /**
   * Get available Ollama models
   */
  async getOllamaModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.ollamaEndpoint}/api/tags`);
      if (!response.ok) {
        throw new Error('Failed to fetch Ollama models');
      }
      
      const data = await response.json();
      return data.models?.map((model: OllamaModel) => model.name) || [];
    } catch (error) {
      console.error('Error fetching Ollama models:', error);
      return [];
    }
  }

  /**
   * Test Ollama connection
   */
  async testOllamaConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.ollamaEndpoint}/api/tags`);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Analyze HTTP transaction using Ollama
   */
  async analyzeWithOllama(
    transaction: HttpTransaction, 
    selectedVulnerabilities: string[],
    model: string = 'llama2'
  ): Promise<AnalysisResult> {
    const startTime = Date.now();
    
    const prompt = `You are an expert Web Security Analyst. Analyze the following COMPLETE HTTP transaction for potential vulnerabilities.

Focus on these vulnerability types: ${selectedVulnerabilities.join(', ')}

COMPLETE HTTP TRANSACTION:

REQUEST:
Method: ${transaction.request.method}
URL: ${transaction.request.url}
Headers: ${JSON.stringify(transaction.request.headers, null, 2)}
${transaction.request.body ? `Body: ${transaction.request.body}` : 'Body: (empty)'}

RESPONSE:
${transaction.response ? `Status: ${transaction.response.statusCode}
Headers: ${JSON.stringify(transaction.response.headers, null, 2)}
${transaction.response.body ? `Body: ${transaction.response.body}` : 'Body: (empty)'}` : 'Response: (no response captured)'}

CRITICAL: Respond with ONLY valid JSON in this exact format:

{
  "findings": [
    {
      "name": "Vulnerability Name",
      "description": "Why this might be vulnerable",
      "severity": "low|medium|high|critical",
      "payload_suggestions": [
        {
          "parameter_to_tamper": "parameter_name",
          "payload_string": "test_payload",
          "description": "What this payload tests"
        }
      ]
    }
  ]
}

If no vulnerabilities found, return exactly: {"findings": []}`;

    try {
      const response = await fetch(`${this.ollamaEndpoint}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          model: model,
          prompt: prompt,
          stream: false,
          format: 'json',
          options: {
            num_ctx: 8192,
            temperature: 0.3,
            top_p: 0.9,
            max_tokens: 2048
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama request failed: ${response.status}`);
      }

      const data: OllamaResponse = await response.json();
      const analysisTime = Date.now() - startTime;
      
      // Parse the JSON response from the model
      try {
        const parsedResponse = JSON.parse(data.response);
        return {
          findings: parsedResponse.findings || [],
          analysis_time: analysisTime,
          model_used: `Ollama (${model})`
        };
      } catch (parseError) {
        console.error('Failed to parse Ollama response:', parseError);
        return {
          findings: [],
          analysis_time: analysisTime,
          model_used: `Ollama (${model}) - Parse Error`
        };
      }
    } catch (error) {
      console.error('Ollama analysis failed:', error);
      throw error;
    }
  }

  /**
   * Analyze HTTP transaction using Gemini
   */
  async analyzeWithGemini(
    transaction: HttpTransaction, 
    selectedVulnerabilities: string[]
  ): Promise<AnalysisResult> {
    if (!this.geminiApiKey) {
      throw new Error('Gemini API key not configured');
    }
    const startTime = Date.now();
    
    const prompt = `You are an expert Web Security Analyst. Analyze the following COMPLETE HTTP transaction for potential vulnerabilities.

Focus on these vulnerability types: ${selectedVulnerabilities.join(', ')}

COMPLETE HTTP TRANSACTION:

REQUEST:
Method: ${transaction.request.method}
URL: ${transaction.request.url}
Headers: ${JSON.stringify(transaction.request.headers, null, 2)}
${transaction.request.body ? `Body: ${transaction.request.body}` : 'Body: (empty)'}

RESPONSE:
${transaction.response ? `Status: ${transaction.response.statusCode}
Headers: ${JSON.stringify(transaction.response.headers, null, 2)}
${transaction.response.body ? `Body: ${transaction.response.body}` : 'Body: (empty)'}` : 'Response: (no response captured)'}

CRITICAL: Respond with ONLY valid JSON in this exact format, no additional text or explanations:
{
  "findings": [
    {
      "name": "Vulnerability Name",
      "description": "Why this might be vulnerable",
      "severity": "low|medium|high|critical",
      "payload_suggestions": [
        {
          "parameter_to_tamper": "parameter_name",
          "payload_string": "test_payload",
          "description": "What this payload tests"
        }
      ]
    }
  ]
}

If no vulnerabilities found, return exactly: {"findings": []}`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': this.geminiApiKey,
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            topP: 0.9,
            maxOutputTokens: 2048,
            candidateCount: 1,
          },
        }),
      });

      if (!response.ok) {
        console.error('Gemini request failed with status:', response.status);
        throw new Error(`Gemini request failed: ${response.status}`);
      }

      const data = await response.json();
      const analysisTime = Date.now() - startTime;
      
      // Check if the response contains the expected structure
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts) {
        console.error('Invalid Gemini response format');
        throw new Error('Invalid Gemini response format');
      }

      const responseText = data.candidates[0].content.parts[0].text;
      if (!responseText) throw new Error('No response from Gemini');

      // Parse the JSON response from Gemini
      try {
        // Clean the response text to extract JSON
        let cleanedResponse = responseText.trim();
        
        // Remove markdown code blocks if present
        if (cleanedResponse.startsWith('```json')) {
          cleanedResponse = cleanedResponse.replace(/```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanedResponse.startsWith('```')) {
          cleanedResponse = cleanedResponse.replace(/```\s*/, '').replace(/\s*```$/, '');
        }
        
        // Find JSON object in the response
        const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cleanedResponse = jsonMatch[0];
        }
        
        const parsedResponse = JSON.parse(cleanedResponse);
        return {
          findings: parsedResponse.findings || [],
          analysis_time: analysisTime,
          model_used: 'Gemini Pro'
        };
      } catch (parseError) {
        return {
          findings: [],
          analysis_time: analysisTime,
          model_used: 'Gemini Pro - Parse Error',
        };
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Test Gemini connection
   */
  async testGeminiConnection(): Promise<boolean> {
    if (!this.geminiApiKey) {
      console.warn('Gemini API key not configured in environment variables');
      return false;
    }
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': this.geminiApiKey,
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Hello, respond with just 'OK'"
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            topP: 0.9,
            maxOutputTokens: 2048,
          },
        }),
      });

      if (!response.ok) {
        console.error('Gemini API response not OK:', response.status, response.statusText);
        return false;
      }

      const data = await response.json();
      console.log('Gemini test response:', data);
      return true;
    } catch (error) {
      console.error('Gemini connection test failed:', error);
      return false;
    }
  }
}

export const aiService = new AIService();