import React, { useState, useEffect } from 'react';
import { aiService } from '../services/aiService';

interface ModelSelectorProps {
  selectedModel: string;
  modelType: 'ollama' | 'gemini';
  onModelChange: (model: string) => void;
  onModelTypeChange: (type: 'ollama' | 'gemini') => void;
}

/**
 * Component for selecting AI model and provider
 */
export function ModelSelector({ 
  selectedModel, 
  modelType, 
  onModelChange, 
  onModelTypeChange 
}: ModelSelectorProps) {
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [isOllamaAvailable, setIsOllamaAvailable] = useState(false);
  const [isGeminiAvailable, setIsGeminiAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [testingGemini, setTestingGemini] = useState(false);

  useEffect(() => {
    loadOllamaModels();
    checkGeminiAvailability();
  }, []);

  const checkGeminiAvailability = async () => {
    try {
      const available = await aiService.testGeminiConnection();
      setIsGeminiAvailable(available);
    } catch (error) {
      console.error('Error checking Gemini availability:', error);
      setIsGeminiAvailable(false);
    }
  };
  const loadOllamaModels = async () => {
    setLoading(true);
    try {
      const isAvailable = await aiService.testOllamaConnection();
      setIsOllamaAvailable(isAvailable);
      
      if (isAvailable) {
        const models = await aiService.getOllamaModels();
        setOllamaModels(models);
      }
    } catch (error) {
      console.error('Error loading Ollama models:', error);
      setIsOllamaAvailable(false);
    }
    setLoading(false);
  };

  const handleRefreshModels = () => {
    loadOllamaModels();
    checkGeminiAvailability();
  };

  const testGeminiConnection = async () => {
    setTestingGemini(true);
    try {
      const isConnected = await aiService.testGeminiConnection();
      if (isConnected) {
        alert('✅ Gemini Pro is connected and working!');
        setIsGeminiAvailable(true);
      } else {
        alert('❌ Gemini Pro connection failed. Check your API key configuration.');
        setIsGeminiAvailable(false);
      }
    } catch (error) {
      alert(`❌ Failed to connect to Gemini Pro: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsGeminiAvailable(false);
    } finally {
      setTestingGemini(false);
    }
  };

  return (
    <div className="model-selector">
      <div className="model-type-selector">
        <label className="model-type-option">
          <input
            type="radio"
            name="modelType"
            value="ollama"
            checked={modelType === 'ollama'}
            onChange={(e) => onModelTypeChange(e.target.value as 'ollama' | 'gemini')}
          />
          <span>Local Ollama</span>
          <span className={`status-indicator ${isOllamaAvailable ? 'available' : 'unavailable'}`}>
            {isOllamaAvailable ? '🟢' : '🔴'}
          </span>
        </label>
        
        <label className="model-type-option">
          <input
            type="radio"
            name="modelType"
            value="gemini"
            checked={modelType === 'gemini'}
            onChange={(e) => onModelTypeChange(e.target.value as 'ollama' | 'gemini')}
          />
          <span>Gemini Pro</span>
          <span className={`status-indicator ${isGeminiAvailable ? 'available' : 'unavailable'}`}>
            {isGeminiAvailable ? '🟢' : '🔴'}
          </span>
        </label>
      </div>

      {modelType === 'ollama' && (
        <div className="ollama-selector">
          {loading ? (
            <div className="loading-models">Loading models...</div>
          ) : !isOllamaAvailable ? (
            <div className="ollama-unavailable">
              <p>Ollama is not available. Make sure it's running on localhost:11434</p>
              <button className="refresh-btn" onClick={handleRefreshModels}>
                Retry Connection
              </button>
            </div>
          ) : ollamaModels.length === 0 ? (
            <div className="no-models">
              <p>No models found. Pull a model using: <code>ollama pull llama2</code></p>
              <button className="refresh-btn" onClick={handleRefreshModels}>
                Refresh Models
              </button>
            </div>
          ) : (
            <div className="model-dropdown">
              <select
                value={selectedModel}
                onChange={(e) => onModelChange(e.target.value)}
                className="model-select"
              >
                {ollamaModels.map(model => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
              <button className="refresh-btn" onClick={handleRefreshModels}>
                Refresh
              </button>
            </div>
          )}
        </div>
      )}

      {modelType === 'gemini' && (
        <div className="gemini-info">
          <p>Using Gemini Pro for analysis</p>
          <small>
            {isGeminiAvailable 
              ? 'API key configured and working' 
              : 'Configure VITE_GEMINI_API_KEY in .env file'
            }
          </small>
          <button 
            className="test-gemini-btn" 
            onClick={testGeminiConnection}
            disabled={testingGemini}
          >
            {testingGemini ? 'Testing...' : 'Test Connection'}
          </button>
        </div>
      )}
    </div>
  );
}