import { create } from 'zustand';
import type { ImageToCodeState, Framework, UISchema, GeneratedCode } from './types';
import {
  analyzeImage,
  buildSchema,
  generateSwiftUI,
  generateJetpackCompose,
  generateReactNative,
  refineCode,
  validateSchema,
} from '../services';

export const useImageToCodeStore = create<ImageToCodeState>((set, get) => ({
  uploadedImage: null,
  analysisStatus: 'idle',
  currentSchema: null,
  selectedFramework: 'swiftui',
  generatedCode: {
    swiftui: null,
    'jetpack-compose': null,
    'react-native': null,
  },
  activeTab: 'schema',

  uploadImage: (imageData) => set({ 
    uploadedImage: imageData,
    analysisStatus: 'uploading'
  }),

  startAnalysis: async () => {
    const { uploadedImage } = get();
    if (!uploadedImage) return;
    
    set({ analysisStatus: 'analyzing-layout' });
    
    // Simulate processing delays for UX
    await new Promise(resolve => setTimeout(resolve, 800));
    set({ analysisStatus: 'extracting-text' });
    
    await new Promise(resolve => setTimeout(resolve, 600));
    set({ analysisStatus: 'identifying-components' });
    
    await new Promise(resolve => setTimeout(resolve, 700));
    set({ analysisStatus: 'building-schema' });
    
    // Build schema
    const analysis = analyzeImage(uploadedImage);
    const schema = buildSchema(analysis);
    
    set({ 
      currentSchema: schema,
      analysisStatus: 'generating-code'
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate code for all frameworks
    const swiftuiCode = generateSwiftUI(schema);
    const composeCode = generateJetpackCompose(schema);
    const rnCode = generateReactNative(schema);
    
    set({ analysisStatus: 'refining-output' });
    
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Refine
    const refinedSwiftUI = refineCode(swiftuiCode, 'swiftui');
    const refinedCompose = refineCode(composeCode, 'jetpack-compose');
    const refinedRN = refineCode(rnCode, 'react-native');
    
    // Validate
    const validation = validateSchema(schema);
    
    set({
      generatedCode: {
        swiftui: refinedSwiftUI,
        'jetpack-compose': refinedCompose,
        'react-native': refinedRN,
      },
      analysisStatus: 'complete',
    });
  },

  selectFramework: (framework) => set({ selectedFramework: framework }),

  regenerateCode: async () => {
    const { currentSchema } = get();
    if (!currentSchema) return;
    
    set({ analysisStatus: 'generating-code' });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate code for all frameworks
    const swiftuiCode = generateSwiftUI(currentSchema);
    const composeCode = generateJetpackCompose(currentSchema);
    const rnCode = generateReactNative(currentSchema);
    
    set({ analysisStatus: 'refining-output' });
    
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Refine
    const refinedSwiftUI = refineCode(swiftuiCode, 'swiftui');
    const refinedCompose = refineCode(composeCode, 'jetpack-compose');
    const refinedRN = refineCode(rnCode, 'react-native');
    
    set({
      generatedCode: {
        swiftui: refinedSwiftUI,
        'jetpack-compose': refinedCompose,
        'react-native': refinedRN,
      },
      analysisStatus: 'complete',
    });
  },

  resetCompilation: () => set({
    uploadedImage: null,
    analysisStatus: 'idle',
    currentSchema: null,
    generatedCode: {
      swiftui: null,
      'jetpack-compose': null,
      'react-native': null,
    },
    activeTab: 'schema',
  }),

  setActiveTab: (tab) => set({ activeTab: tab }),
}));
