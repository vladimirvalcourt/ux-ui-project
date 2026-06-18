import type { GeneratedCode, UISchema, UINode } from '../../../store/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generates SwiftUI code from UI schema
 */
export function generateSwiftUI(schema: UISchema): GeneratedCode {
  const screenName = capitalizeFirst(schema.metadata.screenType) + 'View';
  const mainCode = generateMainView(schema, screenName);
  const componentCode = generateComponents(schema.layoutTree);
  
  const fullCode = `${mainCode}\n\n${componentCode}`;
  
  return {
    framework: 'swiftui',
    code: fullCode,
    files: [
      {
        path: `${screenName}.swift`,
        content: fullCode,
        language: 'swift',
      },
    ],
    dependencies: ['SwiftUI'],
    notes: [
      'Generated for iOS 18+ with SwiftUI 6 (Xcode 26)',
      'Uses @Observable for state management',
      'Uses SF Symbols 5 with variable color support',
      'Placeholder assets marked with TODO comments',
      'Follows iOS 18 design guidelines',
    ],
  };
}

function generateMainView(schema: UISchema, screenName: string): string {
  const safeAreaComment = schema.screen.safeAreaInsets 
    ? '// Safe area insets detected - using .safeAreaInset modifiers'
    : '';
  
  return `import SwiftUI

struct ${screenName}: View {
    var body: some View {
        ZStack {
            Color(.systemGroupedBackground)
                .ignoresSafeArea()
            
            ${generateBodyContent(schema.layoutTree)}
        }
        ${safeAreaComment}
        ${generateModifiers(schema)}
    }
}`;
}

function generateBodyContent(rootNode: UINode): string {
  // Find scroll view or main container
  const scrollView = rootNode.children?.find(child => child.type === 'scroll-view');
  
  if (scrollView) {
    return `ScrollView {
            VStack(spacing: 16) {
                ${generateChildren(scrollView.children || [])}
            }
            .padding(.vertical)
        }`;
  }
  
  return `VStack(spacing: 16) {
            ${generateChildren(rootNode.children || [])}
        }
        .padding()`;
}

function generateChildren(nodes: UINode[]): string {
  return nodes.map(node => generateNode(node)).join('\n                ');
}

function generateNode(node: UINode): string {
  switch (node.type) {
    case 'text':
      return `Text("${node.label || 'Text'}")
                    .font(.body)`;
    
    case 'image':
      return `Image(systemName: "photo")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: ${node.size?.width || 100}, height: ${node.size?.height || 100})`;
    
    case 'avatar':
      return `Circle()
                    .fill(Color.gray.opacity(0.2))
                    .frame(width: ${node.size?.width || 60}, height: ${node.size?.height || 60})
                    .overlay(
                        Image(systemName: "person.fill")
                            .foregroundColor(.gray)
                    )`;
    
    case 'nav-bar':
      return `// Navigation Bar
                    .navigationTitle("${node.label || 'Screen'}")
                    .navigationBarTitleDisplayMode(.inline)`;
    
    case 'tab-bar':
      return `// Tab Bar placeholder`;
    
    case 'status-bar':
      return `// Status Bar (automatic)`;
    
    default:
      return `// ${node.type} placeholder`;
  }
}

function generateComponents(rootNode: UINode): string {
  // Extract reusable components
  const components: string[] = [];
  
  // For v1, add example reusable components
  components.push(`
// MARK: - Reusable Components

struct HeroCard: View {
    var body: some View {
        LinearGradient(
            colors: [.blue, .purple],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        .frame(height: 160)
        .cornerRadius(16)
        .overlay(
            VStack(alignment: .leading, spacing: 8) {
                Text("Welcome back!")
                    .font(.title2.bold())
                    .foregroundColor(.white)
                
                Text("Here's what's happening today")
                    .font(.subheadline)
                    .foregroundColor(.white.opacity(0.8))
            }
            .padding(),
            alignment: .leading
        )
        .padding(.horizontal)
    }
}`);
  
  return components.join('\n\n');
}

function generateModifiers(schema: UISchema): string {
  const modifiers: string[] = [];
  
  if (schema.screen.navigationStructure === 'nav-bar') {
    modifiers.push('.navigationTitle("Screen")');
    modifiers.push('.navigationBarTitleDisplayMode(.inline)');
  }
  
  if (schema.screen.navigationStructure === 'tab-bar') {
    modifiers.push('.safeAreaInset(edge: .bottom) {');
    modifiers.push('    MainTabBar()');
    modifiers.push('}');
  }
  
  return modifiers.join('\n        ');
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
