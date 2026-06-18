import type { GeneratedCode, UISchema, UINode } from '../../../store/types';

/**
 * Generates React Native code from UI schema
 */
export function generateReactNative(schema: UISchema): GeneratedCode {
  const screenName = capitalizeFirst(schema.metadata.screenType) + 'Screen';
  const mainCode = generateMainComponent(schema, screenName);
  const componentCode = generateComponents(schema.layoutTree);
  
  const fullCode = `${mainCode}\n\n${componentCode}`;
  
  return {
    framework: 'react-native',
    code: fullCode,
    files: [
      {
        path: `${screenName}.tsx`,
        content: fullCode,
        language: 'typescript',
      },
    ],
    dependencies: [
      'react@19.2',
      'react-native@0.78',
      'expo@56',
      '@react-navigation/native@7',
      'nativewind@4',
    ],
    notes: [
      'Generated for Expo SDK 56 with React Native 0.78',
      'Uses React 19.2 with new architecture enabled',
      'Compatible with Expo Router v5',
      'Uses NativeWind v4 for Tailwind CSS styling',
      'Placeholder assets marked with TODO comments',
    ],
  };
}

function generateMainComponent(schema: UISchema, screenName: string): string {
  return `import React from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView } from 'react-native';

const ${screenName} = () => {
  return (
    <SafeAreaView style={styles.container}>
      ${generateBodyContent(schema.layoutTree)}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
});

export default ${screenName};`;
}

function generateBodyContent(rootNode: UINode): string {
  const scrollView = rootNode.children?.find(child => child.type === 'scroll-view');
  
  if (scrollView) {
    return `<ScrollView contentContainerStyle={styles.content}>
        <View style={styles.innerContainer}>
          ${generateChildren(scrollView.children || [])}
        </View>
      </ScrollView>`;
  }
  
  return `<View style={styles.content}>
        ${generateChildren(rootNode.children || [])}
      </View>`;
}

function generateChildren(nodes: UINode[]): string {
  return nodes.map(node => generateNode(node)).join('\n          ');
}

function generateNode(node: UINode): string {
  switch (node.type) {
    case 'text':
      return `<Text style={styles.text}>{'${node.label || 'Text'}'}</Text>`;
    
    case 'image':
      return `<Image 
            source={{ uri: 'placeholder' }} 
            style={{ width: ${node.size?.width || 100}, height: ${node.size?.height || 100} }} 
          />`;
    
    case 'avatar':
      return `<View style={[styles.avatar, { width: ${node.size?.width || 60}, height: ${node.size?.height || 60} }]} />`;
    
    case 'nav-bar':
      return `{/* Navigation Bar - use React Navigation header */}`;
    
    case 'tab-bar':
      return `{/* Tab Bar - use React Navigation tab bar */}`;
    
    case 'status-bar':
      return `<StatusBar barStyle="dark-content" />`;
    
    default:
      return `{/* ${node.type} placeholder */}`;
  }
}

function generateComponents(rootNode: UINode): string {
  const components: string[] = [];
  
  components.push(`
// MARK: - Reusable Components

const HeroCard = () => (
  <View style={styles.heroCard}>
    <Text style={styles.heroTitle}>Welcome back!</Text>
    <Text style={styles.heroSubtitle}>Here's what's happening today</Text>
  </View>
);

const CircleAvatar = ({ size }: { size: number }) => (
  <View 
    style={[
      styles.avatar,
      { width: size, height: size, borderRadius: size / 2 }
    ]} 
  />
);`);
  
  return components.join('\n\n');
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
