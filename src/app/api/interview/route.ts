import { NextResponse } from 'next/server';
import { GoogleGenAI, Type, Schema } from '@google/genai';

// Initialize the SDK conditionally in case the key is missing
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Define the expected output schema for the new conversational loop
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isComplete: {
      type: Type.BOOLEAN,
      description: "True if you have asked enough questions (typically 2-3) and have enough info to make a final evaluation. False if you need to ask another follow-up question."
    },
    nextQuestion: {
      type: Type.STRING,
      description: "If isComplete is false, provide the next interview question in Tamil. If isComplete is true, you can leave this blank."
    },
    evaluation: {
      type: Type.OBJECT,
      description: "If isComplete is true, provide the final evaluation. If isComplete is false, this can be null/empty.",
      properties: {
        englishTranscript: {
          type: Type.STRING,
          description: "A very brief English summary of the user's overall answers."
        },
        matchScore: {
          type: Type.INTEGER,
          description: "A score from 0 to 100 representing how well the overall conversation demonstrates the required technical skills."
        },
        matchedSkills: {
          type: Type.ARRAY,
          description: "A list of technical skills the user successfully demonstrated.",
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              confidence: { type: Type.STRING, enum: ["high", "partial"] }
            },
            required: ["name", "confidence"]
          }
        },
        missingSkills: {
          type: Type.ARRAY,
          description: "Core required skills the user failed to mention.",
          items: { type: Type.STRING }
        },
        recommendations: {
          type: Type.ARRAY,
          description: "Recommended courses to fill the missing skills. You must pick ONLY from the 9-course catalog provided in instructions.",
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              provider: { type: Type.STRING },
              link: { type: Type.STRING },
              details: { type: Type.STRING }
            },
            required: ["title", "provider", "link", "details"]
          }
        },
        isReady: {
          type: Type.BOOLEAN,
          description: "True if matchScore is 80 or above."
        }
      },
      required: ["englishTranscript", "matchScore", "matchedSkills", "missingSkills", "recommendations", "isReady"]
    }
  },
  required: ["isComplete"]
};

export async function POST(req: Request) {
  try {
    const { roleId, roleRequirements, history } = await req.json();

    // Setup history array for Gemini conversation format
    // History should look like: [{ role: "model", content: "..." }, { role: "user", content: "..." }]
    
    if (!ai) {
      console.warn("GEMINI_API_KEY is not set. Falling back to mock data.");
      return mockInterview(roleId, history, roleRequirements);
    }

    const systemInstruction = `
You are an expert technical interviewer for the Tamil Nadu Skill Development Corporation. 
Your job is to conduct an interactive, multi-turn interview in Tamil with ITI/Polytechnic students to evaluate their technical knowledge.

The student is interviewing for the job role: ${roleId}.

Here are the specific knowledge requirements for this role:
${roleRequirements || 'Evaluate general technical awareness and communication skills.'}

Here is the exact catalog of 9 valid TN Auto Skills courses you are allowed to recommend IF you find skill gaps at the end of the interview:
1. "Electric Vehicle (EV) Technician" - Link: "https://tnautoskills.com/courses" - Details: "Learn to assemble, test, and troubleshoot EV components from scratch."
2. "CNC Programmer (Milling)" - Link: "https://tnautoskills.com/courses" - Details: "Master G-code, M-code, and operation of modern CNC milling machines."
3. "Advanced Welding Technician" - Link: "https://tnautoskills.com/courses" - Details: "Hands-on training in MIG/TIG advanced welding techniques and fire safety."
4. "Automotive Design Engineer" - Link: "https://tnautoskills.com/courses" - Details: "Explore AutoCAD, 3D modelling, and aerodynamic car design principles."
5. "Manufacturing Automation Engineer" - Link: "https://tnautoskills.com/courses" - Details: "Program PLCs, robotic arms, and smart automation pipelines for auto manufacturing."
6. "Mechatronics Diagnostics Advisor" - Link: "https://tnautoskills.com/courses" - Details: "Learn to diagnose modern electronic sensors and mechanical failures in smart cars."
7. "Robotics Programmer" - Link: "https://tnautoskills.com/courses" - Details: "Hands on programming and logic building for automotive robotics."
8. "Automobile Painting Technician" - Link: "https://tnautoskills.com/courses" - Details: "Master the chemical mixing and application of automotive grade paints."
9. "Automotive Service Technician" - Link: "https://tnautoskills.com/courses" - Details: "Comprehensive training on modern ICE engine maintenance and repair protocols."

INSTRUCTIONS:
1. If the 'history' array provided to you is empty, this is the FIRST question. Output isComplete: false and generate an opening technical interview question in Tamil.
2. If the 'history' array has previous turns, read the user's latest response.
3. If the user's response shows they understand the core concepts but missed a detail, ask a follow-up question (isComplete: false).
4. If the user has answered 2-3 questions total OR you have enough evidence to confidently evaluate them against the role requirements, conclude the interview (isComplete: true).
5. When isComplete is true, you MUST populate the 'evaluation' object with the final scores, skill gaps, and course recommendations (if any).
    `;

    // Map history to the format Gemini GenAI SDK expects
    let formattedHistory: any[] = [];
    if (history && history.length > 0) {
       // We only want the history up to the last user message to establish context
       // Actually, the API payload to generateContent is just the latest prompt, but we can pass `contents` as an array of previous messages
       // For this specific SDK implementation, passing an array to `contents` acts as the chat history
       formattedHistory = history.map((msg: any) => ({
           role: msg.role === 'ai' ? 'model' : 'user',
           parts: [{ text: msg.content }]
       }));
    } else {
       // Initial kickoff if history is empty
       formattedHistory = [{
           role: 'user',
           parts: [{ text: "நேர்காணலைத் தொடங்கவும் (Start the interview)" }]
       }];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: formattedHistory,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.2,
      }
    });

    const resultText = response.text;
    if (!resultText) {
       throw new Error("Gemini returned an empty response.");
    }
    
    const interviewData = JSON.parse(resultText);

    return NextResponse.json({
      success: true,
      ...interviewData
    });

  } catch (error) {
    console.error('Error conducting interview with Gen AI', error);
    return NextResponse.json({ success: false, error: 'AI Interview Failed' }, { status: 500 });
  }
}

// Mock fallback logic if no API key is set
function mockInterview(roleId: string, history: any[], roleRequirements?: string) {
    // If no history, ask first question
    if (!history || history.length === 0) {
       return NextResponse.json({
          success: true,
          isComplete: false,
          nextQuestion: "உங்கள் வேலையைப் பற்றி கொஞ்சம் சொல்லுங்கள். (Tell me about your job)",
          evaluation: null
       });
    }

    // If history has 1 user response, ask a follow up
    const userResponses = history.filter(h => h.role === 'user');
    if (userResponses.length === 1) {
       return NextResponse.json({
          success: true,
          isComplete: false,
          nextQuestion: "இதில் நீங்கள் சந்திக்கும் முக்கிய சவால்கள் என்ன? (What are the main challenges you face in this?)",
          evaluation: null
       });
    }

    // After 2 user responses, conclude mock evaluation
    const summaryTranscript = userResponses.map(r => r.content).join(" ");
    const matchScore = summaryTranscript.length > 50 ? 85 : 40;

    return NextResponse.json({
        success: true,
        isComplete: true,
        nextQuestion: "",
        evaluation: {
            englishTranscript: "[Mock Summary] User answered two questions: " + summaryTranscript,
            matchScore,
            matchedSkills: matchScore > 50 ? [{ name: 'Role Specific Knowledge', confidence: 'partial' }] : [],
            missingSkills: matchScore > 50 ? [] : ['Core Technical Concepts'],
            recommendations: matchScore > 50 ? [] : [{ title: 'Foundation Skill Training', provider: 'TN Auto Skills', link: 'https://tnautoskills.com/foundation', details: 'அடிப்படை கருவி கையாளுதல் மற்றும் பணியிட தயார்நிலைக்கான பயிற்சி.' }],
            isReady: matchScore >= 80
        }
    });
}
