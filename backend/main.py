from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List, Dict, Any
import os
import re
from dotenv import load_dotenv
from groq import Groq
from langgraph.graph import StateGraph, END
from typing_extensions import TypedDict
import json
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from io import BytesIO
import datetime

# Load environment variables
load_dotenv()

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq client
groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

class RequirementsInput(BaseModel):
    requirements: str

class AnalysisState(TypedDict):
    requirements: str
    features: List[str]
    business_logic: str
    ui_flow: str
    ui_screens: List[Dict[str, Any]]
    test_cases: List[Dict[str, str]]

def call_groq(prompt: str, system_message: str = "You are a helpful assistant.") -> str:
    """Call Groq API with error handling and text cleaning"""
    try:
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": prompt}
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=2000
        )
        
        # Clean the response text
        response = chat_completion.choices[0].message.content
        if response:
            # Remove control characters and clean text
            response = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', response)
            response = response.strip()
        
        return response or "No response generated"
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Groq API error: {str(e)}")

def extract_features(state: AnalysisState) -> AnalysisState:
    """Node 1: Extract features from requirements"""
    prompt = f"""
    Analyze the following application requirements and extract the main features.
    List 5-10 key features as bullet points.
    
    Requirements:
    {state['requirements']}
    
    Provide ONLY the feature list, one feature per line, without numbering.
    """
    
    system_message = "You are an expert business analyst specializing in feature extraction."
    response = call_groq(prompt, system_message)
    
    # Parse features
    features = [line.strip('- •').strip() for line in response.split('\n') if line.strip() and not line.strip().startswith('#')]
    state['features'] = features[:10]  # Limit to 10 features
    
    return state

def analyze_business_logic(state: AnalysisState) -> AnalysisState:
    """Node 2: Generate business logic description"""
    prompt = f"""
    Based on these application requirements and features, describe the backend workflow and business logic.
    Include data flow, core processes, and business rules.
    
    Requirements: {state['requirements']}
    Features: {', '.join(state['features'])}
    
    Provide a clear, structured description of the business logic.
    """
    
    system_message = "You are a backend architect expert in designing business logic."
    response = call_groq(prompt, system_message)
    
    state['business_logic'] = response.strip()
    return state

def analyze_ui_flow(state: AnalysisState) -> AnalysisState:
    """Node 3: Analyze UI flow"""
    prompt = f"""
    Describe the user interface flow for this application.
    Explain how users navigate between screens and interact with features.
    
    Requirements: {state['requirements']}
    Features: {', '.join(state['features'])}
    
    Provide a clear user journey description.
    """
    
    system_message = "You are a UX designer specializing in user flow analysis."
    response = call_groq(prompt, system_message)
    
    state['ui_flow'] = response.strip()
    return state

def generate_ui_screens(state: AnalysisState) -> AnalysisState:
    """Node 4: Generate UI screen suggestions"""
    prompt = f"""
    Suggest UI screens for this application with their components.
    For each screen, provide: name, description, and main components.
    
    Requirements: {state['requirements']}
    Features: {', '.join(state['features'])}
    
    Format as JSON array:
    [
        {{
            "name": "Screen Name",
            "description": "Brief description",
            "components": ["Component1", "Component2", "Component3"]
        }}
    ]
    
    Provide ONLY the JSON array, no additional text.
    """
    
    system_message = "You are a UI/UX designer expert in screen layout design."
    response = call_groq(prompt, system_message)
    
    try:
        # Extract JSON from response
        json_start = response.find('[')
        json_end = response.rfind(']') + 1
        if json_start != -1 and json_end > json_start:
            screens = json.loads(response[json_start:json_end])
            state['ui_screens'] = screens
        else:
            # Fallback if JSON parsing fails
            state['ui_screens'] = [
                {
                    "name": "Main Screen",
                    "description": "Primary user interface",
                    "components": ["Header", "Navigation", "Content Area"]
                }
            ]
    except:
        state['ui_screens'] = [
            {
                "name": "Main Screen",
                "description": "Primary user interface",
                "components": ["Header", "Navigation", "Content Area"]
            }
        ]
    
    return state

def generate_test_cases(state: AnalysisState) -> AnalysisState:
    """Node 5: Generate test cases"""
    prompt = f"""
    Generate test cases for this application.
    For each test case provide: name, type (unit/integration/e2e), steps, and expected result.
    
    Requirements: {state['requirements']}
    Features: {', '.join(state['features'])}
    
    Format as JSON array:
    [
        {{
            "name": "Test Case Name",
            "type": "unit|integration|e2e",
            "steps": "Test steps description",
            "expected": "Expected result"
        }}
    ]
    
    Provide ONLY the JSON array, no additional text.
    """
    
    system_message = "You are a QA engineer expert in test case design."
    response = call_groq(prompt, system_message)
    
    try:
        # Extract JSON from response
        json_start = response.find('[')
        json_end = response.rfind(']') + 1
        if json_start != -1 and json_end > json_start:
            test_cases = json.loads(response[json_start:json_end])
            state['test_cases'] = test_cases
        else:
            # Fallback if JSON parsing fails
            state['test_cases'] = [
                {
                    "name": "Basic functionality test",
                    "type": "integration",
                    "steps": "Test core features",
                    "expected": "All features work correctly"
                }
            ]
    except:
        state['test_cases'] = [
            {
                "name": "Basic functionality test",
                "type": "integration",
                "steps": "Test core features",
                "expected": "All features work correctly"
            }
        ]
    
    return state

# Build LangGraph workflow
def create_analysis_workflow():
    """Create the LangGraph workflow"""
    workflow = StateGraph(AnalysisState)
    
    # Add nodes
    workflow.add_node("extract_features", extract_features)
    workflow.add_node("analyze_business_logic", analyze_business_logic)
    workflow.add_node("analyze_ui_flow", analyze_ui_flow)
    workflow.add_node("generate_ui_screens", generate_ui_screens)
    workflow.add_node("generate_test_cases", generate_test_cases)
    
    # Define edges (sequential flow)
    workflow.set_entry_point("extract_features")
    workflow.add_edge("extract_features", "analyze_business_logic")
    workflow.add_edge("analyze_business_logic", "analyze_ui_flow")
    workflow.add_edge("analyze_ui_flow", "generate_ui_screens")
    workflow.add_edge("generate_ui_screens", "generate_test_cases")
    workflow.add_edge("generate_test_cases", END)
    
    return workflow.compile()

# Initialize workflow
analysis_graph = create_analysis_workflow()

@app.post("/analyze")
async def analyze_requirements(req: RequirementsInput):
    """Main endpoint to analyze requirements"""
    if not req.requirements or len(req.requirements.strip()) < 10:
        raise HTTPException(status_code=400, detail="Requirements text is too short")
    
    try:
        # Initialize state
        initial_state: AnalysisState = {
            "requirements": req.requirements,
            "features": [],
            "business_logic": "",
            "ui_flow": "",
            "ui_screens": [],
            "test_cases": []
        }
        
        # Run the workflow
        final_state = analysis_graph.invoke(initial_state)
        
        # Return results
        return {
            "features": final_state["features"],
            "business_logic": final_state["business_logic"],
            "ui_flow": final_state["ui_flow"],
            "ui_screens": final_state["ui_screens"],
            "test_cases": final_state["test_cases"]
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.get("/")
async def root():
    return {"message": "Application Analyzer API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

def generate_pdf_report(analysis_data: dict) -> BytesIO:
    """Generate PDF report from analysis data"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=18)
    
    # Get styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=30,
        textColor=colors.HexColor('#1f2937'),
        alignment=1  # Center alignment
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        spaceAfter=12,
        textColor=colors.HexColor('#374151'),
        borderWidth=1,
        borderColor=colors.HexColor('#e5e7eb'),
        borderPadding=8,
        backColor=colors.HexColor('#f9fafb')
    )
    
    # Build content
    story = []
    
    # Title
    story.append(Paragraph("AI Application Analysis Report", title_style))
    story.append(Spacer(1, 20))
    
    # Generated date
    story.append(Paragraph(f"Generated on: {datetime.datetime.now().strftime('%B %d, %Y at %I:%M %p')}", styles['Normal']))
    story.append(Spacer(1, 30))
    
    # Features Section
    story.append(Paragraph("🎯 Feature Extraction", heading_style))
    story.append(Spacer(1, 12))
    for i, feature in enumerate(analysis_data.get('features', []), 1):
        story.append(Paragraph(f"{i}. {feature}", styles['Normal']))
        story.append(Spacer(1, 6))
    story.append(Spacer(1, 20))
    
    # Business Logic Section
    story.append(Paragraph("⚡ Business Logic Analysis", heading_style))
    story.append(Spacer(1, 12))
    story.append(Paragraph(analysis_data.get('business_logic', 'No business logic analysis available'), styles['Normal']))
    story.append(Spacer(1, 20))
    
    # UI Flow Section
    story.append(Paragraph("🎨 UI Flow Analysis", heading_style))
    story.append(Spacer(1, 12))
    story.append(Paragraph(analysis_data.get('ui_flow', 'No UI flow analysis available'), styles['Normal']))
    story.append(Spacer(1, 20))
    
    # UI Screens Section
    story.append(Paragraph("📱 UI Screens", heading_style))
    story.append(Spacer(1, 12))
    for screen in analysis_data.get('ui_screens', []):
        story.append(Paragraph(f"<b>{screen.get('name', 'Unnamed Screen')}</b>", styles['Normal']))
        story.append(Paragraph(screen.get('description', 'No description'), styles['Normal']))
        if screen.get('components'):
            story.append(Paragraph(f"Components: {', '.join(screen['components'])}", styles['Normal']))
        story.append(Spacer(1, 12))
    story.append(Spacer(1, 20))
    
    # Test Cases Section
    story.append(Paragraph("🧪 Test Cases", heading_style))
    story.append(Spacer(1, 12))
    for test in analysis_data.get('test_cases', []):
        story.append(Paragraph(f"<b>{test.get('name', 'Unnamed Test')} ({test.get('type', 'unknown')})</b>", styles['Normal']))
        story.append(Paragraph(f"Steps: {test.get('steps', 'No steps defined')}", styles['Normal']))
        story.append(Paragraph(f"Expected: {test.get('expected', 'No expected result defined')}", styles['Normal']))
        story.append(Spacer(1, 12))
    
    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_txt_report(analysis_data: dict) -> str:
    """Generate TXT report from analysis data"""
    report = []
    report.append("=" * 60)
    report.append("AI APPLICATION ANALYSIS REPORT")
    report.append("=" * 60)
    report.append(f"Generated on: {datetime.datetime.now().strftime('%B %d, %Y at %I:%M %p')}")
    report.append("")
    
    # Features
    report.append("🎯 FEATURE EXTRACTION")
    report.append("-" * 30)
    for i, feature in enumerate(analysis_data.get('features', []), 1):
        report.append(f"{i}. {feature}")
    report.append("")
    
    # Business Logic
    report.append("⚡ BUSINESS LOGIC ANALYSIS")
    report.append("-" * 30)
    report.append(analysis_data.get('business_logic', 'No business logic analysis available'))
    report.append("")
    
    # UI Flow
    report.append("🎨 UI FLOW ANALYSIS")
    report.append("-" * 30)
    report.append(analysis_data.get('ui_flow', 'No UI flow analysis available'))
    report.append("")
    
    # UI Screens
    report.append("📱 UI SCREENS")
    report.append("-" * 30)
    for screen in analysis_data.get('ui_screens', []):
        report.append(f"Screen: {screen.get('name', 'Unnamed Screen')}")
        report.append(f"Description: {screen.get('description', 'No description')}")
        if screen.get('components'):
            report.append(f"Components: {', '.join(screen['components'])}")
        report.append("")
    
    # Test Cases
    report.append("🧪 TEST CASES")
    report.append("-" * 30)
    for test in analysis_data.get('test_cases', []):
        report.append(f"Test: {test.get('name', 'Unnamed Test')} ({test.get('type', 'unknown')})")
        report.append(f"Steps: {test.get('steps', 'No steps defined')}")
        report.append(f"Expected: {test.get('expected', 'No expected result defined')}")
        report.append("")
    
    report.append("=" * 60)
    report.append("End of Report")
    report.append("=" * 60)
    
    return "\n".join(report)

@app.post("/export/pdf")
async def export_pdf(analysis_data: dict):
    """Export analysis results as PDF"""
    try:
        pdf_buffer = generate_pdf_report(analysis_data)
        return Response(
            content=pdf_buffer.getvalue(),
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=analysis_report.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")

@app.post("/export/txt")
async def export_txt(analysis_data: dict):
    """Export analysis results as TXT"""
    try:
        txt_content = generate_txt_report(analysis_data)
        return Response(
            content=txt_content,
            media_type="text/plain",
            headers={"Content-Disposition": "attachment; filename=analysis_report.txt"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TXT generation failed: {str(e)}")

class ChatRequest(BaseModel):
    message: str
    analysis: dict

@app.post("/chat")
async def chat_about_analysis(req: ChatRequest):
    """Chat with AI about the analysis results"""
    try:
        # Create context from analysis
        context = f"""
        Analysis Results:
        Features: {', '.join(req.analysis.get('features', []))}
        Business Logic: {req.analysis.get('business_logic', 'N/A')}
        UI Flow: {req.analysis.get('ui_flow', 'N/A')}
        UI Screens: {len(req.analysis.get('ui_screens', []))} screens
        Test Cases: {len(req.analysis.get('test_cases', []))} test cases
        """
        
        prompt = f"""
        Based on the following analysis results, answer the user's question:
        
        {context}
        
        User Question: {req.message}
        
        Provide a helpful, detailed response about the analysis or implementation suggestions.
        """
        
        system_message = "You are an expert software architect and developer. Help users understand and implement their application analysis results."
        
        response = call_groq(prompt, system_message)
        
        return {"response": response}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)