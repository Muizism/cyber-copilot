# 🛡️ Cyber Co-Pilot - AI-Powered Security Assessment Tool

![Cyber Co-Pilot Interface](public/image.png)

**Cyber Co-Pilot** is a professional Firefox extension designed for security researchers and penetration testers. It provides AI-powered vulnerability analysis of HTTP requests with automated payload generation and testing capabilities.

## ✨ Features

### 🔍 **Automated Vulnerability Detection**
- **Real-time HTTP Request Monitoring**: Captures all HTTP/HTTPS traffic automatically
- **AI-Powered Analysis**: Uses Ollama (local) or Gemini Pro (cloud) for intelligent vulnerability detection
- **Context-Aware Scanning**: Analyzes complete request/response pairs for comprehensive assessment
- **Professional Payload Generation**: Creates targeted test payloads based on detected vulnerabilities

### 🎯 **Comprehensive Vulnerability Coverage**
- **Injection Attacks**: SQL, NoSQL, LDAP, XPath, Command, Code, Template, Header, XML
- **Cross-Site Scripting**: Stored, Reflected, DOM-based XSS variants
- **Access Control**: IDOR, Privilege Escalation, Path Traversal, File Inclusion
- **Authentication**: Bypass, Session Fixation, JWT vulnerabilities
- **Server-Side**: SSRF, XXE, Deserialization, File Upload vulnerabilities
- **Client-Side**: CSRF, Clickjacking, CORS misconfiguration
- **Business Logic**: Workflow bypass, Rate limiting, Price manipulation
- **API Security**: GraphQL, REST API abuse, API key exposure
- **Modern Threats**: Prototype pollution, WebSocket vulnerabilities, Container escape

### 🤖 **Dual AI Engine Support**
- **Local Ollama**: Privacy-focused local AI models (llama2, codellama, etc.)
- **Gemini Pro**: Google's advanced cloud AI for enhanced analysis
- **Automatic Fallback**: Seamlessly switches between services for reliability
- **Model Selection**: Choose from available Ollama models or use Gemini Pro

### 🔧 **Advanced Testing Features**
- **Auto Payload Testing**: Automatically tests generated payloads against target endpoints
- **Smart Parameter Detection**: Identifies URL parameters, JSON fields, and form data
- **Request Modification**: Intelligently modifies requests with test payloads
- **Response Analysis**: Analyzes responses for vulnerability confirmation
- **Rate Limiting**: Built-in delays to avoid overwhelming target servers

### 📊 **Professional Reporting**
- **Severity Classification**: Critical, High, Medium, Low risk categorization
- **Detailed Findings**: Comprehensive vulnerability descriptions and impact analysis
- **Export Capabilities**: JSON, CSV, and Burp Suite compatible formats
- **Security Reports**: Automated security assessment reports
- **Copy-to-Clipboard**: Easy payload and request copying for manual testing

### 🎛️ **Advanced Controls**
- **Domain Scoping**: Filter requests by specific domains or subdomains
- **Auto-Capture Toggle**: Enable/disable automatic request monitoring
- **Request Filtering**: Search and filter captured requests
- **Bulk Operations**: Select multiple requests for batch processing
- **Real-time Updates**: Live request capture with instant notifications

## 🚀 Installation

### Prerequisites
- **Firefox Browser** (Latest version recommended)
- **Node.js** (v16 or higher)
- **npm** or **yarn** package manager

### Option 1: Install from Source (Recommended for Development)

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-username/cyber-co-pilot.git
   cd cyber-co-pilot
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Extension**
   ```bash
   npm run build
   ```

4. **Load in Firefox**
   - Open Firefox and navigate to `about:debugging`
   - Click "This Firefox" in the sidebar
   - Click "Load Temporary Add-on..."
   - Navigate to the `dist` folder and select `manifest.json`

### Option 2: Development Mode

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Load Extension** (same as above, but use files from `dist` folder)

## ⚙️ Configuration

### AI Service Setup

#### Option 1: Local Ollama (Recommended for Privacy)

1. **Install Ollama**
   ```bash
   # macOS
   brew install ollama
   
   # Linux
   curl -fsSL https://ollama.ai/install.sh | sh
   
   # Windows
   # Download from https://ollama.ai/download
   ```

2. **Start Ollama Service**
   ```bash
   ollama serve
   ```

3. **Pull AI Models**
   ```bash
   # Recommended models for security analysis
   ollama pull llama2
   ollama pull codellama
   ollama pull deepseek-coder
   ```

4. **Verify Installation**
   - Open the extension
   - Select "Local Ollama" in model selector
   - Click "Refresh" to load available models

#### Option 2: Google Gemini Pro (Cloud-based)

1. **Get Gemini API Key**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the generated key

2. **Configure Environment**
   - Create `.env` file in project root:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Rebuild Extension**
   ```bash
   npm run build
   ```

4. **Test Connection**
   - Select "Gemini Pro" in the extension
   - Click "Test Connection" to verify setup

## 📖 Usage Guide

### 1. **Basic Operation**

1. **Open Extension**: Click the Cyber Co-Pilot icon in Firefox toolbar
2. **Select Vulnerabilities**: Choose vulnerability types to focus on from the left panel
3. **Browse Target Site**: Navigate to the website you want to test
4. **Monitor Requests**: Watch as HTTP requests are automatically captured
5. **Select Request**: Click on any captured request to view details
6. **Analyze**: Click "Analyze with AI" to perform security assessment

### 2. **Vulnerability Selection**

The extension supports 80+ vulnerability types organized in categories:

- **Injection**: SQL, NoSQL, Command, Code injection variants
- **XSS**: All cross-site scripting types
- **Access Control**: IDOR, privilege escalation, path traversal
- **Authentication**: Session management, JWT, OAuth issues
- **Server-Side**: SSRF, XXE, deserialization attacks
- **Client-Side**: CSRF, clickjacking, CORS issues
- **API**: GraphQL, REST API, rate limiting issues
- **Modern**: Prototype pollution, WebSocket vulnerabilities

**Tips:**
- Use "Select All" for comprehensive scanning
- Focus on specific categories for targeted testing
- Combine multiple categories for thorough assessment

### 3. **Request Analysis Workflow**

1. **Capture Phase**
   - Enable "Auto ON" for automatic request capture
   - Use domain scoping to focus on specific targets
   - Filter requests using the search functionality

2. **Selection Phase**
   - Review captured requests in the left panel
   - Look for interesting endpoints (admin, api, login)
   - Select requests with parameters or POST data

3. **Analysis Phase**
   - Click "Analyze with AI" button
   - Wait for AI processing (usually 10-30 seconds)
   - Review generated findings and severity levels

4. **Testing Phase**
   - Use "Auto Test Payloads" for automated testing
   - Copy individual payloads for manual testing
   - Monitor responses for vulnerability confirmation

### 4. **Advanced Features**

#### Domain Scoping
```
1. Enter target domain (e.g., example.com)
2. Toggle "Scope ON" to filter requests
3. Only requests to specified domain will be captured
```

#### Export Functionality
- **JSON Format**: Complete request/response data
- **CSV Format**: Summary data for spreadsheet analysis
- **Burp Suite**: Compatible format for Burp Suite import

#### Security Reports
- Generates comprehensive security assessment reports
- Includes statistics, findings summary, and recommendations
- Exportable in JSON format for further processing

### 5. **Model Selection Guide**

#### Ollama Models (Local)
- **llama2**: General-purpose, good for basic analysis
- **codellama**: Code-focused, excellent for injection attacks
- **deepseek-coder**: Advanced code analysis, best for complex vulnerabilities
- **qwen2.5-coder**: Latest model with enhanced security knowledge

#### Gemini Pro (Cloud)
- **Advantages**: Latest AI technology, comprehensive analysis
- **Considerations**: Requires internet, sends data to Google
- **Best for**: Complex analysis, when local models are unavailable

## 🔒 Security Considerations

### Data Privacy
- **Local Processing**: Ollama keeps all data on your machine
- **Cloud Processing**: Gemini Pro sends requests to Google servers
- **No Data Storage**: Extension doesn't store sensitive data permanently
- **Temporary Data**: Request data cleared when extension closes

### Responsible Usage
- **Authorization**: Only test applications you own or have permission to test
- **Rate Limiting**: Built-in delays prevent overwhelming target servers
- **Legal Compliance**: Ensure compliance with local laws and regulations
- **Ethical Testing**: Use for legitimate security research only

### Best Practices
1. **Use Local Models**: Prefer Ollama for sensitive applications
2. **Scope Testing**: Use domain scoping to limit testing scope
3. **Manual Verification**: Always manually verify AI-generated findings
4. **Documentation**: Keep records of testing activities
5. **Responsible Disclosure**: Report findings through proper channels

## 🛠️ Troubleshooting

### Common Issues

#### Extension Not Loading
```bash
# Check if build was successful
npm run build

# Verify manifest.json exists in dist folder
ls dist/manifest.json

# Reload extension in Firefox
# Go to about:debugging -> This Firefox -> Reload
```

#### Ollama Connection Issues
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama service
ollama serve

# Verify models are installed
ollama list
```

#### Gemini API Issues
```bash
# Verify API key in .env file
cat .env

# Test API key manually
curl -H "X-goog-api-key: YOUR_API_KEY" \
  https://generativelanguage.googleapis.com/v1beta/models
```

#### No Requests Captured
1. **Check Auto Capture**: Ensure "Auto ON" is enabled
2. **Verify Scope**: Disable scope or check domain settings
3. **Browser Permissions**: Ensure extension has necessary permissions
4. **HTTPS Sites**: Some sites may block request interception

### Debug Mode
Enable debug logging by opening browser console:
```javascript
// In extension popup, press F12 and check console for errors
console.log("Debug information will appear here");
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
```bash
# Fork and clone the repository
git clone https://github.com/your-username/cyber-co-pilot.git

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

### Reporting Issues
- Use GitHub Issues for bug reports
- Include browser version, extension version, and steps to reproduce
- Provide console logs when possible

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Ollama Team**: For providing excellent local AI infrastructure
- **Google AI**: For Gemini Pro API access
- **Security Community**: For vulnerability research and methodologies
- **Open Source Contributors**: For various libraries and tools used

## 📞 Support

- **Documentation**: Check this README and inline help
- **Issues**: Report bugs on GitHub Issues
- **Discussions**: Join GitHub Discussions for questions
- **Security**: Report security issues privately via email

## 🔄 Changelog

### Version 1.0.0
- Initial release with AI-powered vulnerability detection
- Support for Ollama and Gemini Pro
- 80+ vulnerability types coverage
- Automated payload testing
- Professional reporting features

---

**⚠️ Disclaimer**: This tool is for authorized security testing only. Users are responsible for ensuring they have proper authorization before testing any applications. The developers are not responsible for any misuse of this tool.