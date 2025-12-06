import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, Hairstyle, FaceAnalysis } from "../types";

const apiKey = process.env.API_KEY;

export const analyzeFaceAndGetHairstyles = async (base64Image: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          {
            text: `Act as a world-renowned Celebrity Stylist and Grooming Expert. Your judgement is impeccable, and you are known for finding the absolute perfect look for any client.
            
            Analyze this client's photo and provide a premium consultation.

            **CRITICAL VERIFICATION STEP**:
            First, determine if the image contains a **real human face**.
            - If the image is of an animal, object, landscape, cartoon, or if no face is clearly visible: Output strictly \`{"error": "NOT_HUMAN"}\`.
            - If a real human face is detected, proceed with the following analysis and output the full JSON.

            1. **Face & Structure**: Analyze the 3D structure (jawline, cheekbones, ratios) and face shape with extreme precision.
            2. **Hair Analysis**: Assess hairline status and density.
            3. **Hairstyles**: Recommend 4 distinct, high-fashion or timeless hairstyles that are MATHEMATICALLY perfect for their face shape.
               - **CRITICAL**: Use specific professional barber terminology (e.g., "Low Taper Fade", "Textured French Crop", "Modern Mullet", "Buzz Cut with Line Up", "Flow", "Slick Back", etc.).
               - Ensure variety (Short, Medium, Long options if applicable).
            4. **Feature Enhancement (Natural)**: Suggest natural, homemade, or non-surgical methods to improve their specific facial features.
               - Examples: "Mewing for jawline definition", "Gua Sha for cheekbone sculpting", "Ice water therapy for de-puffing", "Rosemary oil for hairline", etc.
            5. **Color Theory**: Determine their seasonal color palette (e.g., Deep Autumn, Light Summer) and recommend specific clothing colors to wear.
            6. **Skincare**: A simple but effective homemade skincare routine using kitchen ingredients.

            Output strictly in VALID JSON format. Do not use Markdown code blocks.
            
            The JSON output must strictly follow this structure (unless returning the error above):
            {
              "analysis": {
                "faceShape": "Oval/Square/Diamond/etc",
                "faceFeatures": ["High cheekbones", "Strong jawline", etc],
                "hairTextureEstimate": "Straight/Wavy/Curly/Coily",
                "hairline": "Receding/Norwood 2/Straight/etc",
                "hairDensity": "Thick/Thin/Fine",
                "faceStructure": {
                    "jawline": "Detailed description of jawline",
                    "cheekbones": "Detailed description of cheekbones",
                    "forehead": "Description of forehead dimensions",
                    "symmetry": "Assessment of symmetry",
                    "profile": "Side profile assessment"
                },
                "skin": {
                  "tone": "Description",
                  "type": "Oily/Dry/Combo",
                  "conditions": ["Acne", "Dark Circles", etc],
                  "summary": "Short summary",
                  "clothingColors": [
                    { "name": "Color Name", "hex": "#RRGGBB", "reason": "Why it suits skin tone" }
                  ]
                }
              },
              "recommendations": [
                {
                  "name": "Specific Style Name",
                  "description": "Professional description of the cut",
                  "reasoning": "Why this perfectly suits the client's face structure",
                  "stylingTips": "Expert styling advice",
                  "category": "Formal/Casual/Trendy"
                }
              ],
              "naturalRemedies": [
                {
                    "name": "Enhancement Technique",
                    "ingredients": ["Item 1", "Item 2"],
                    "instructions": "How to perform/apply",
                    "frequency": "Frequency",
                    "targetCondition": "Feature being improved (e.g. Jawline, Skin Texture)"
                }
              ],
              "skincare": {
                "morning": [{ "step": "Step 1", "product": "Homemade Item", "purpose": "Why" }],
                "evening": [{ "step": "Step 1", "product": "Homemade Item", "purpose": "Why" }],
                "advice": "General expert lifestyle advice"
              }
            }`
          }
        ]
      },
      config: {
        temperature: 0.2, 
      }
    });

    if (!response.text) {
      throw new Error("No response received from Gemini.");
    }

    const cleanText = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedResult = JSON.parse(cleanText);

    if (parsedResult.error === 'NOT_HUMAN') {
        throw new Error("No human face detected. Please ensure you are capturing a clear photo of a real person.");
    }

    return parsedResult as AnalysisResult;

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    let message = error.message;
    
    // Check for common error patterns if it's not our custom error
    if (!message.includes("No human face detected")) {
        if (message.includes('400') || message.includes('SAFETY') || message.includes('blocked')) {
             message = "The photo was unclear, too dark, or flagged by safety filters. Please try a clear, well-lit photo of your face directly facing the camera.";
        } else if (message.includes('503')) {
            message = "Our AI stylists are currently busy. Please try again in a moment.";
        } else {
            message = "Analysis failed. Please ensure your face is clearly visible and the lighting is good.";
        }
    }
    
    throw new Error(message);
  }
};

export const getAlternativeHairstyle = async (
    base64Image: string, 
    avoidStyle: string, 
    currentAnalysis: FaceAnalysis
): Promise<Hairstyle> => {
    if (!apiKey) throw new Error("API Key is missing");

    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
                    {
                        text: `The client (Face Shape: ${currentAnalysis.faceShape}) disliked the suggestion "${avoidStyle}".
                        
                        As a master stylist, correct this. Provide ONE completely different, superior hairstyle recommendation.
                        
                        **CRITICAL INSTRUCTION FOR VARIETY**:
                        - If the previous style was SHORT, try a MEDIUM or LONG style (if it suits the face).
                        - Change the category completely (e.g., if it was 'Fade', try 'Flow', 'Crop', or 'Classic').
                        - Ensure the new recommendation is distinct in texture and silhouette.
                        
                        Output strictly in VALID JSON format (no markdown):
                        {
                          "name": "New Style Name",
                          "description": "Description",
                          "reasoning": "Why this is a better fit",
                          "stylingTips": "Styling tips",
                          "category": "Category"
                        }`
                    }
                ]
            },
            config: { temperature: 0.5 } // Slightly higher temp for variety
        });

        if (!response.text) throw new Error("No response");
        const cleanText = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText) as Hairstyle;

    } catch (e) {
        console.error("Alt Hairstyle Error", e);
        throw e;
    }
};

export const generateVisualisation = async (
    userBase64: string, 
    type: 'hair' | 'skin' | 'remedy', 
    styleName: string, 
    description: string,
    viewType: 'front' | 'closeup' | 'result' | 'natural' | 'original' = 'front',
    context?: string
): Promise<string | null> => {
    if (!apiKey) throw new Error("API Key is missing");
    
    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = userBase64.split(',')[1] || userBase64;
    
    let promptText = "";
    
    if (viewType === 'closeup') {
        promptText = `Generate a realistic CLOSE UP PORTRAIT of this person with the hairstyle: ${styleName}. ${description}. Focus on the hair texture and cut details. The person must look highly attractive.`;
    } else if (viewType === 'natural') {
        promptText = `Generate a CANDID, NATURAL LIGHT portrait of this person with the hairstyle: ${styleName}. ${description}. 
        The photo should look like it was taken outdoors in soft daylight or near a window. 
        NO STUDIO LIGHTING. Focus on realistic skin texture, soft shadows, and a relaxed, natural appearance.`;
    } else if (viewType === 'original') {
        promptText = `Generate a photo of THIS EXACT PERSON with the hairstyle: ${styleName}. ${description}.
        CRITICAL: Maintain the exact same pose, lighting, background, and image quality as the provided reference image.
        The goal is to make it look like the original photo, but with a new haircut. Do not apply beauty filters or studio lighting. Preserve skin texture and environment.`;
    } else if (viewType === 'result') {
         promptText = `Generate a realistic "After" photo of this person showing significant improvements. Context: ${context || 'Improved health and beauty'}. They should look radiant, healthy, and highly attractive with flawless features related to the context.`;
    } else {
        // Default Front View
        promptText = `Generate a realistic portrait of THIS EXACT PERSON with a new hairstyle: ${styleName}. ${description}. The person must look highly attractive, like a professional model shoot with beauty lighting.`;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image', 
            contents: {
                parts: [
                    { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
                    {
                        text: `${promptText}
                        
                        CRITICAL INSTRUCTIONS FOR HIGH ATTRACTIVENESS & FACIAL PRESERVATION:
                        1. **Identity Preservation**: You MUST strictly preserve the original person's eye color, eye shape, eyebrow shape/thickness, and nose shape. Do not alter these facial features.
                        2. **Beauty Lighting**: ${viewType === 'natural' || viewType === 'original' ? 'Use natural lighting matching the scene.' : 'Use flattering studio lighting.'}
                        3. **High Fidelity**: The image must look like a raw, high-quality DSLR photo (85mm lens).
                        4. **No Distortion**: Ensure eyes are symmetrical and face shape is natural.
                        5. **Hair Integration**: Hair must look physically real with individual strands and natural rooting.
                        `
                    }
                ]
            },
            config: {}
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
        return null;
    } catch (e) {
        console.error("Image Gen Error", e);
        return null;
    }
}