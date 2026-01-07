
export interface AnalysisResult {
  analysis: string;
  generatedImage?: string; // Base64 of the 3D rendered version
  threeDDescription: {
    textures: string;
    lighting: string;
    details: string;
  };
  diyGuide: {
    materials: string[];
    steps: string[];
  };
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  result?: AnalysisResult;
}
