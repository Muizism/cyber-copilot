import React, { useState, useEffect } from 'react';
import { HttpTransaction, AnalysisResult } from './types';
import { VulnerabilitySelector } from './components/VulnerabilitySelector';
import { RequestList } from './components/RequestList';
import { RequestDetail } from './components/RequestDetail';
import { AnalysisPanel } from './components/AnalysisPanel';
import { ModelSelector } from './components/ModelSelector';
import { useBrowserStorage } from './hooks/useChromeStorage';
import { aiService } from './services/aiService';
import './index.css';

/**
 * Main application component for the Cyber Co-Pilot Firefox extension
 */
function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<HttpTransaction | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('llama2');
  const [modelType, setModelType] = useState<'ollama' | 'gemini'>('ollama');
  
  const { value: selectedVulnerabilities, updateValue: setSelectedVulnerabilities } = 
    useBrowserStorage<string[]>('selectedVulnerabilities', ['SQLi', 'XSS', 'IDOR']);

  // Initialize extension
  useEffect(() => {
    const initExtension = async () => {
      try {
        // Check if browser APIs are available
        if (typeof browser !== 'undefined' || typeof chrome !== 'undefined') {
          console.log('Extension APIs available');
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Extension initialization failed:', error);
        setIsLoading(false);
      }
    };
    
    initExtension();
  }, []);

  // Clear analysis result when request changes
  useEffect(() => {
    setAnalysisResult(null);
  }, [selectedRequest]);

  const handleRequestSelect = (request: HttpTransaction) => {
    setSelectedRequest(request);
  };

  const handleAnalyze = async () => {
    if (!selectedRequest || selectedVulnerabilities.length === 0) {
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      let result: AnalysisResult;
      
      if (modelType === 'ollama') {
        // Try Ollama first
        try {
          result = await aiService.analyzeWithOllama(
            selectedRequest, 
            selectedVulnerabilities,
            selectedModel
          );
        } catch (ollamaError) {
          console.warn('Ollama failed, falling back to Gemini:', ollamaError);
          // Fallback to Gemini if available
          try {
            result = await aiService.analyzeWithGemini(selectedRequest, selectedVulnerabilities);
            result.model_used += ' (Ollama fallback)';
          } catch (geminiError) {
            console.error('Both Ollama and Gemini failed:', geminiError);
            throw new Error('Both AI services are unavailable');
          }
        }
      } else {
        // Use Gemini directly
        result = await aiService.analyzeWithGemini(selectedRequest, selectedVulnerabilities);
      }
      
      setAnalysisResult(result);
    } catch (error) {
      console.error('Analysis failed:', error);
      setAnalysisResult({
        findings: [],
        analysis_time: 0,
        model_used: `Error - ${error instanceof Error ? error.message : 'Analysis Failed'}`
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="app loading-screen">
        <div className="loading-content">
          <div className="spinner-large"></div>
          <h2>🛡️ Cyber Co-Pilot</h2>
          <p>Loading security assessment tool...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="app-header">
        <div className="header-content">
          <div>
            <h1 className="app-title">
              <span className="icon">🛡️</span>
              Cyber Co-Pilot
            </h1>
            <p className="app-subtitle">AI-Powered Security Assessment Tool</p>
          </div>
        </div>
        
        <ModelSelector
          selectedModel={selectedModel}
          modelType={modelType}
          onModelChange={setSelectedModel}
          onModelTypeChange={setModelType}
        />
      </div>

      <div className="app-content">
        <div className="left-panel">
          <VulnerabilitySelector
            selectedVulnerabilities={selectedVulnerabilities}
            onSelectionChange={setSelectedVulnerabilities}
          />
          <RequestList
            selectedRequestId={selectedRequest?.id || null}
            onRequestSelect={handleRequestSelect}
          />
        </div>

        <div className="right-panel">
          <RequestDetail
            transaction={selectedRequest}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            analysisResult={analysisResult}
          />
          <AnalysisPanel
            result={analysisResult}
            isAnalyzing={isAnalyzing}
          />
        </div>
      </div>
    </div>
  );
}

export default App;