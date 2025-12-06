export interface Hairstyle {
  name: string;
  description: string;
  reasoning: string;
  stylingTips: string;
  category: string;
}

export interface RoutineStep {
  step: string;
  product: string;
  purpose: string;
}

export interface ColorRecommendation {
    name: string;
    hex: string;
    reason: string;
}

export interface SkinAnalysis {
  tone: string;
  type: string; 
  conditions: string[]; 
  summary: string;
  clothingColors: ColorRecommendation[]; 
}

export interface NaturalRemedy {
    name: string;
    ingredients: string[];
    instructions: string;
    frequency: string;
    targetCondition: string; 
}

export interface FaceStructure {
    jawline: string;
    cheekbones: string;
    forehead: string;
    symmetry: string;
    profile: string; 
}

export interface FaceAnalysis {
  faceShape: string;
  faceFeatures: string[];
  hairTextureEstimate: string;
  hairline: string; 
  hairDensity: string; 
  faceStructure: FaceStructure; 
  skin: SkinAnalysis;
}

export interface SkincareRoutine {
  morning: RoutineStep[];
  evening: RoutineStep[];
  advice: string;
}

export interface AnalysisResult {
  analysis: FaceAnalysis;
  recommendations: Hairstyle[];
  naturalRemedies: NaturalRemedy[]; 
  skincare: SkincareRoutine;
}

export interface AdminEntry {
  id: string;
  timestamp: number;
  originalImage: string;
}

export enum AppState {
  IDLE = 'IDLE',
  CAMERA = 'CAMERA',
  PROCESSING = 'PROCESSING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}