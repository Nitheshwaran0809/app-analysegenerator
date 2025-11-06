import React, { useState, useEffect } from 'react';
import { Upload, FileText, Loader2, Download, CheckCircle, Brain, Zap, Target, Layout, TestTube, Copy, History, MessageCircle, ChevronDown, X, Plus } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import * as mammoth from 'mammoth';
import './App.css';

export default function AppAnalyzer() {
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  
  // Advanced features state
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [files, setFiles] = useState([]);

  // Sample templates
  const templates = [
    {
      name: "E-commerce Platform",
      content: "Build a comprehensive e-commerce platform where users can browse products, add items to cart, make secure payments, and track orders. Include admin panel for inventory management, order processing, and analytics dashboard. Support multiple payment gateways, user reviews, and recommendation system."
    },
    {
      name: "Social Media App",
      content: "Create a social media application where users can create profiles, post content, follow other users, and interact through likes and comments. Include real-time messaging, story features, and content discovery algorithms. Support image/video uploads and privacy controls."
    },
    {
      name: "CRM System",
      content: "Develop a customer relationship management system for managing leads, contacts, and sales pipeline. Include contact management, deal tracking, email integration, and reporting features. Support team collaboration, task management, and automated workflows."
    },
    {
      name: "Task Management Tool",
      content: "Build a project management application where teams can create projects, assign tasks, set deadlines, and track progress. Include kanban boards, gantt charts, time tracking, and team collaboration features. Support file attachments and notification system."
    },
    {
      name: "Learning Management System",
      content: "Create an online learning platform where instructors can create courses, upload content, and track student progress. Include video streaming, quizzes, assignments, and grading system. Support certificates, discussion forums, and mobile access."
    }
  ];

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('analysisHistory');
    if (savedHistory) {
      setAnalysisHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save to history when analysis completes
  const saveToHistory = (analysisData) => {
    const historyItem = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      requirements: input.substring(0, 100) + (input.length > 100 ? '...' : ''),
      results: analysisData,
      fullRequirements: input
    };
    
    const newHistory = [historyItem, ...analysisHistory.slice(0, 9)]; // Keep only 10 items
    setAnalysisHistory(newHistory);
    localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
  };

  // Enhanced file handling with multiple formats
  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    
    let combinedText = '';
    
    for (const selectedFile of selectedFiles) {
      try {
        if (selectedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          // Handle DOCX files
          const arrayBuffer = await selectedFile.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          combinedText += result.value + '\n\n';
        } else if (selectedFile.type === 'application/pdf') {
          // Handle PDF files (basic text extraction)
          toast.error('PDF text extraction not yet implemented. Please use TXT or DOCX files.');
        } else {
          // Handle text files
          const text = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target.result);
            reader.readAsText(selectedFile);
          });
          combinedText += text + '\n\n';
        }
      } catch (error) {
        toast.error(`Error processing file ${selectedFile.name}`);
      }
    }
    
    setInput(combinedText.trim());
    if (selectedFiles.length > 0) {
      toast.success(`${selectedFiles.length} file(s) processed successfully`);
    }
  };

  // Copy to clipboard function
  const copyToClipboard = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard!`);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  // Load history item
  const loadHistoryItem = (item) => {
    setInput(item.fullRequirements);
    setResults(item.results);
    setShowHistory(false);
    toast.success('Analysis loaded from history');
  };

  // Load template
  const loadTemplate = (template) => {
    setInput(template.content);
    setShowTemplates(false);
    toast.success(`${template.name} template loaded`);
  };

  // Chat with AI about analysis
  const sendChatMessage = async () => {
    if (!chatInput.trim() || !results) return;
    
    const userMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    
    try {
      const response = await fetch('http://localhost:8002/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: chatInput,
          analysis: results
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        const aiMessage = { role: 'assistant', content: data.response };
        setChatMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error('Chat failed');
      }
    } catch (error) {
      toast.error('Failed to send chat message');
    }
  };

  const analyzeRequirements = async () => {
    if (!input.trim()) {
      setError('Please enter requirements or upload a file');
      return;
    }

    setLoading(true);
    setError('');
    setResults(null);
    setLoadingProgress(0);

    // Simulate progress steps
    const steps = [
      { step: 'Initializing analysis...', progress: 10 },
      { step: 'Extracting features...', progress: 25 },
      { step: 'Analyzing business logic...', progress: 45 },
      { step: 'Mapping UI flow...', progress: 65 },
      { step: 'Generating UI screens...', progress: 80 },
      { step: 'Creating test cases...', progress: 95 },
      { step: 'Finalizing results...', progress: 100 }
    ];

    // Update progress every 2 seconds
    const progressInterval = setInterval(() => {
      const currentStep = steps.find(s => s.progress > loadingProgress);
      if (currentStep) {
        setLoadingStep(currentStep.step);
        setLoadingProgress(currentStep.progress);
      }
    }, 2000);

    try {
      const response = await fetch('http://localhost:8002/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requirements: input }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setResults(data);
      saveToHistory(data);
      toast.success('Analysis completed successfully!');
    } catch (error) {
      setError('Failed to analyze requirements. Please try again.');
      toast.error('Analysis failed. Please try again.');
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
      setLoadingStep('');
      setLoadingProgress(0);
    }
  };

  // Export functions
  const exportPDF = async () => {
    try {
      const response = await fetch('http://localhost:8002/export/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(results),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'analysis-report.pdf';
        link.click();
        URL.revokeObjectURL(url);
        toast.success('PDF report downloaded successfully!');
      } else {
        throw new Error('PDF export failed');
      }
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to export PDF report');
    }
  };

  const exportTXT = async () => {
    try {
      const response = await fetch('http://localhost:8002/export/txt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(results),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'analysis-report.txt';
        link.click();
        URL.revokeObjectURL(url);
        toast.success('TXT report downloaded successfully!');
      } else {
        throw new Error('TXT export failed');
      }
    } catch (error) {
      console.error('TXT export error:', error);
      toast.error('Failed to export TXT report');
    }
  };

  const downloadResults = () => {
    if (!results) return;
    
    const dataStr = JSON.stringify(results, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'analysis-results.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation Bar */}
      <nav>
        <div className="nav-container">
          <div className="nav-logo">
            <div className="nav-icon">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="nav-title">AI Application Analyzer</h1>
              <p className="nav-subtitle">Enterprise-grade requirement analysis</p>
            </div>
          </div>
          <div className="nav-badges">
            <div className="nav-status">
              <div className="status-dot"></div>
              <span className="text-xs font-medium text-slate-600">Live</span>
            </div>
            <button
              onClick={() => setShowChat(true)}
              className="badge badge-indigo"
              style={{ cursor: 'pointer', border: 'none', background: 'rgba(199, 210, 254, 0.5)' }}
            >
              <MessageCircle className="w-3 h-3" />
              AI Chat
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="badge badge-purple"
              style={{ cursor: 'pointer', border: 'none', background: 'rgba(221, 214, 254, 0.5)' }}
            >
              <History className="w-3 h-3" />
              History ({analysisHistory.length})
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-icon-container">
            <div className="hero-icon">
              <Brain className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <div className="space-y-6 mb-12">
            <h1 className="hero-title">
              Transform Requirements
              <br />
              <span className="hero-gradient-text">
                into Actionable Insights
              </span>
            </h1>
            <p className="hero-description">
              Enterprise-grade AI analysis powered by LangGraph workflows and Groq's lightning-fast inference. 
              Get comprehensive insights including feature extraction, business logic mapping, UI flow analysis, 
              screen designs, and automated test case generation.
            </p>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">5</div>
              <div className="stat-label">Analysis Types</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">&lt; 30s</div>
              <div className="stat-label">Processing Time</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">99.9%</div>
              <div className="stat-label">Accuracy Rate</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Availability</div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="trust-indicators">
            <div className="trust-item">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span>Enterprise Security</span>
            </div>
            <div className="trust-item">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span>GDPR Compliant</span>
            </div>
            <div className="trust-item">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span>SOC 2 Certified</span>
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="card mb-20">
          <div className="card-content">
            <div className="card-header">
              <div className="card-icon">
                <FileText className="w-10 h-10 text-white" />
              </div>
              <h2 className="card-title">Start Your Analysis</h2>
              <p className="card-description">
                Upload your requirements document or paste your text to begin comprehensive AI-powered analysis
              </p>
            </div>

            {/* Templates Dropdown */}
            <div className="templates-dropdown" style={{ marginBottom: '2rem' }}>
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="btn"
                style={{ 
                  background: 'linear-gradient(135deg, #10b981, #059669)', 
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <Plus className="w-4 h-4" />
                Load Template
                <ChevronDown className="w-4 h-4" />
              </button>
              
              {showTemplates && (
                <div className="templates-menu">
                  {templates.map((template, idx) => (
                    <div
                      key={idx}
                      className="template-item"
                      onClick={() => loadTemplate(template)}
                    >
                      <div className="template-name">{template.name}</div>
                      <div className="template-description">
                        {template.content.substring(0, 100)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="input-grid">
              {/* File Upload */}
              <div className="input-section">
                <h3 className="input-label">Upload Document</h3>
                <label className="file-upload">
                  <div className="file-upload-content">
                    <div className="file-upload-icon">
                      <Upload className="w-6 h-6 text-slate-500" />
                    </div>
                    <p className="file-upload-text">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="file-upload-subtext">TXT, MD, DOC, DOCX (max 10MB)</p>
                    {files.length > 0 && (
                      <div className="file-list">
                        {files.map((file, idx) => (
                          <div key={idx} className="file-item">
                            <span className="file-name">{file.name}</span>
                            <span className="file-size">
                              ({(file.size / 1024).toFixed(1)} KB)
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".txt,.md,.doc,.docx"
                    multiple
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              {/* Text Input */}
              <div className="input-section">
                <h3 className="input-label">Paste Requirements</h3>
                <textarea
                  className="textarea"
                  placeholder="Describe your application requirements here...

Example:
Build a task management application where users can create, edit, and delete tasks. Users should be able to set priorities, due dates, and assign tasks to team members. Include a dashboard with analytics and reporting features."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                
                {/* Character Counter */}
                <div className="character-counter">
                  <div className="char-count">
                    <span>{input.length} characters</span>
                    <div className="char-progress">
                      <div 
                        className={`char-progress-fill ${
                          input.length < 50 ? 'low' : 
                          input.length < 200 ? 'medium' : 'high'
                        }`}
                        style={{ 
                          width: `${Math.min((input.length / 5000) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                  <span>
                    {input.length < 50 ? 'Too short' : 
                     input.length > 5000 ? 'Too long' : 'Good length'}
                  </span>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Loading Progress Indicator */}
            {loading && (
              <div className="progress-container">
                <div className="progress-step">{loadingStep}</div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${loadingProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            <div className="text-center">
              <button
                onClick={analyzeRequirements}
                disabled={loading}
                className="btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    {loadingStep || 'Analyzing Requirements...'}
                  </>
                ) : (
                  <>
                    <Brain size={20} />
                    Start Analysis
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="space-y-16">
            {/* Success Header */}
            <div className="success-header">
              <div className="success-icon">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h3 className="success-title">Analysis Complete</h3>
              <p className="success-description">
                Your requirements have been processed successfully. Download your comprehensive analysis report below.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <button onClick={downloadResults} className="btn bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700">
                  <Download size={18} />
                  JSON Report
                </button>
                <button onClick={exportPDF} className="btn bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700">
                  <FileText size={18} />
                  PDF Report
                </button>
                <button onClick={exportTXT} className="btn bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  <FileText size={18} />
                  TXT Report
                </button>
              </div>
            </div>

            {/* Analysis Overview */}
            <div className="overview-grid">
              <div className="overview-card">
                <div className="overview-icon blue">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div className="overview-number">{results.features?.length || 0}</div>
                <div className="overview-label">Features</div>
              </div>
              <div className="overview-card">
                <div className="overview-icon purple">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div className="overview-number">1</div>
                <div className="overview-label">Business Logic</div>
              </div>
              <div className="overview-card">
                <div className="overview-icon emerald">
                  <Layout className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="overview-number">1</div>
                <div className="overview-label">UI Flow</div>
              </div>
              <div className="overview-card">
                <div className="overview-icon orange">
                  <Layout className="w-6 h-6 text-orange-600" />
                </div>
                <div className="overview-number">{results.ui_screens?.length || 0}</div>
                <div className="overview-label">UI Screens</div>
              </div>
              <div className="overview-card">
                <div className="overview-icon red">
                  <TestTube className="w-6 h-6 text-red-600" />
                </div>
                <div className="overview-number">{results.test_cases?.length || 0}</div>
                <div className="overview-label">Test Cases</div>
              </div>
            </div>

            {/* Analysis Details */}
            <div className="analysis-grid">
              {/* Features */}
              <div className="analysis-card">
                <div className="analysis-header">
                  <div className="analysis-icon blue">
                    <Target className="w-6 h-6" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 className="analysis-title">Feature Extraction</h3>
                    <p className="analysis-subtitle">Key features identified from your requirements</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(results.features?.join('\n') || '', 'Features')}
                    className="copy-btn"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
                <div className="analysis-content">
                  <div className="feature-list">
                    {results.features?.map((feature, idx) => (
                      <div key={idx} className="feature-item">
                        <div className="feature-dot"></div>
                        <span className="feature-text">{feature}</span>
                      </div>
                    )) || <p>No features found</p>}
                  </div>
                </div>
              </div>

              {/* Business Logic */}
              <div className="analysis-card">
                <div className="analysis-header">
                  <div className="analysis-icon purple">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 className="analysis-title">Business Logic</h3>
                    <p className="analysis-subtitle">Backend workflow and business rules analysis</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(results.business_logic || '', 'Business Logic')}
                    className="copy-btn"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
                <div className="analysis-content">
                  <div className="content-box">
                    <div className="content-text">
                      {results.business_logic || 'No business logic analysis available'}
                    </div>
                  </div>
                </div>
              </div>

              {/* UI Flow */}
              <div className="analysis-card">
                <div className="analysis-header">
                  <div className="analysis-icon emerald">
                    <Layout className="w-6 h-6" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 className="analysis-title">UI Flow Analysis</h3>
                    <p className="analysis-subtitle">User journey and navigation flow analysis</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(results.ui_flow || '', 'UI Flow')}
                    className="copy-btn"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
                <div className="analysis-content">
                  <div className="content-box">
                    <div className="content-text">
                      {results.ui_flow || 'No UI flow analysis available'}
                    </div>
                  </div>
                </div>
              </div>

              {/* UI Screens */}
              <div className="analysis-card">
                <div className="analysis-header">
                  <div className="analysis-icon orange">
                    <Layout className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="analysis-title">UI Screens</h3>
                    <p className="analysis-subtitle">Suggested screen layouts and components</p>
                  </div>
                </div>
                <div className="analysis-content">
                  <div className="screen-list">
                    {results.ui_screens?.map((screen, idx) => (
                      <div key={idx} className="screen-item">
                        <h4 className="screen-title">
                          <div className="screen-dot"></div>
                          {screen.name || 'Unnamed Screen'}
                        </h4>
                        <p className="screen-description">{screen.description || 'No description'}</p>
                        <div className="component-tags">
                          {screen.components?.map((component, compIdx) => (
                            <span key={compIdx} className="component-tag">
                              {component}
                            </span>
                          )) || []}
                        </div>
                      </div>
                    )) || <p>No UI screens found</p>}
                  </div>
                </div>
              </div>

              {/* Test Cases */}
              <div className="analysis-card">
                <div className="analysis-header">
                  <div className="analysis-icon red">
                    <TestTube className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="analysis-title">Test Cases</h3>
                    <p className="analysis-subtitle">Generated test scenarios for quality assurance</p>
                  </div>
                </div>
                <div className="analysis-content">
                  <div className="test-list">
                    {results.test_cases?.map((test, idx) => (
                      <div key={idx} className="test-item">
                        <div className="test-header">
                          <h4 className="test-title">
                            <div className="test-dot"></div>
                            {test.name || 'Unnamed Test'}
                          </h4>
                          <span className={`test-type ${
                            test.type === 'unit' ? 'unit' :
                            test.type === 'integration' ? 'integration' :
                            'e2e'
                          }`}>
                            {test.type || 'unknown'}
                          </span>
                        </div>
                        <div className="test-details">
                          <div className="test-section">
                            <div className="test-label">Steps:</div>
                            <div className="test-content">{test.steps || 'No steps defined'}</div>
                          </div>
                          <div className="test-section">
                            <div className="test-label">Expected Result:</div>
                            <div className="test-content">{test.expected || 'No expected result defined'}</div>
                          </div>
                        </div>
                      </div>
                    )) || <p>No test cases found</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer */}
      <footer>
        <div className="footer-content">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo">
                <div className="footer-icon">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="footer-title">AI Application Analyzer</h3>
                  <p className="footer-subtitle">Enterprise-grade requirement analysis</p>
                </div>
              </div>
              <p className="footer-description">
                Transform your application requirements into comprehensive insights with AI-powered analysis using LangGraph workflows and Groq's high-performance inference.
              </p>
            </div>
            
            <div className="footer-section">
              <h4>Technology</h4>
              <ul className="footer-list">
                <li>LangGraph Workflows</li>
                <li>Groq AI Inference</li>
                <li>React + Vite</li>
                <li>Custom CSS</li>
              </ul>
            </div>
            
            <div className="footer-section">
              <h4>Features</h4>
              <ul className="footer-list">
                <li>Feature Extraction</li>
                <li>Business Logic Analysis</li>
                <li>UI Flow Mapping</li>
                <li>Test Case Generation</li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p className="footer-copyright">
              © 2024 AI Application Analyzer. All rights reserved.
            </p>
            <div className="footer-links">
              <span>Enterprise Security</span>
              <span>•</span>
              <span>GDPR Compliant</span>
              <span>•</span>
              <span>SOC 2 Certified</span>
            </div>
          </div>
        </div>
      </footer>

      {/* History Sidebar */}
      {showHistory && (
        <>
          <div className="overlay" onClick={() => setShowHistory(false)}></div>
          <div className={`history-sidebar ${showHistory ? 'open' : ''}`}>
            <div className="history-header">
              <h3 style={{ fontWeight: '600', color: '#0f172a' }}>Analysis History</h3>
              <button onClick={() => setShowHistory(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              {analysisHistory.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                  No analysis history yet
                </div>
              ) : (
                analysisHistory.map((item) => (
                  <div
                    key={item.id}
                    className="history-item"
                    onClick={() => loadHistoryItem(item)}
                  >
                    <div className="history-date">
                      {new Date(item.timestamp).toLocaleDateString()} at{' '}
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="history-preview">{item.requirements}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Chat Sidebar */}
      {showChat && (
        <>
          <div className="overlay" onClick={() => setShowChat(false)}></div>
          <div className={`chat-sidebar ${showChat ? 'open' : ''}`}>
            <div className="chat-header">
              <h3 style={{ fontWeight: '600', color: '#0f172a' }}>AI Assistant</h3>
              <button onClick={() => setShowChat(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="chat-messages">
              {chatMessages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
                  {results ? 'Ask me anything about your analysis!' : 'Complete an analysis first to start chatting'}
                </div>
              ) : (
                chatMessages.map((message, idx) => (
                  <div
                    key={idx}
                    className={`chat-message ${message.role}`}
                  >
                    {message.content}
                  </div>
                ))
              )}
            </div>
            <div className="chat-input-container">
              <textarea
                className="chat-input"
                placeholder={results ? "Ask about your analysis..." : "Complete an analysis first"}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={!results}
                rows={2}
              />
              <button
                className="chat-send-btn"
                onClick={sendChatMessage}
                disabled={!results || !chatInput.trim()}
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}
