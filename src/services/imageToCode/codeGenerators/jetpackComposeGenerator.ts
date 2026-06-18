import type { GeneratedCode, UISchema, UINode } from '../../../store/types';

/**
 * Generates Jetpack Compose code from UI schema
 */
export function generateJetpackCompose(schema: UISchema): GeneratedCode {
  const screenName = capitalizeFirst(schema.metadata.screenType) + 'Screen';
  const mainCode = generateMainComposable(schema, screenName);
  const componentCode = generateComponents(schema.layoutTree);
  
  const fullCode = `${mainCode}\n\n${componentCode}`;
  
  return {
    framework: 'jetpack-compose',
    code: fullCode,
    files: [
      {
        path: `${screenName}.kt`,
        content: fullCode,
        language: 'kotlin',
      },
    ],
    dependencies: [
      'androidx.compose.ui:ui:1.7',
      'androidx.compose.material3:material3:1.3',
      'androidx.navigation:navigation-compose:2.8',
      'androidx.lifecycle:lifecycle-viewmodel-compose:2.8',
    ],
    notes: [
      'Generated for Android API 24+ with Kotlin 2.1',
      'Uses Material3 1.3 with dynamic color support',
      'Compatible with Jetpack Compose 1.7',
      'Uses Navigation Compose 2.8',
      'Placeholder assets marked with TODO comments',
    ],
  };
}

function generateMainComposable(schema: UISchema, screenName: string): string {
  return `import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun ${screenName}() {
    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background
    ) {
        ${generateBodyContent(schema.layoutTree)}
    }
}`;
}

function generateBodyContent(rootNode: UINode): string {
  const scrollView = rootNode.children?.find(child => child.type === 'scroll-view');
  
  if (scrollView) {
    return `Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            ${generateChildren(scrollView.children || [])}
        }`;
  }
  
  return `Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            ${generateChildren(rootNode.children || [])}
        }`;
}

function generateChildren(nodes: UINode[]): string {
  return nodes.map(node => generateNode(node)).join('\n            ');
}

function generateNode(node: UINode): string {
  switch (node.type) {
    case 'text':
      return `Text(
                text = "${node.label || 'Text'}",
                style = MaterialTheme.typography.bodyLarge
            )`;
    
    case 'image':
      return `Image(
                painter = painterResource(id = R.drawable.placeholder),
                contentDescription = null,
                modifier = Modifier.size(${node.size?.width || 100}.dp)
            )`;
    
    case 'avatar':
      return `CircleAvatar(
                size = ${node.size?.width || 60}.dp
            )`;
    
    case 'nav-bar':
      return `// Navigation Bar
            TopAppBar(title = { Text("${node.label || 'Screen'}") })`;
    
    case 'tab-bar':
      return `// Tab Bar placeholder`;
    
    case 'status-bar':
      return `// Status Bar handled by system`;
    
    default:
      return `// ${node.type} placeholder`;
  }
}

function generateComponents(rootNode: UINode): string {
  const components: string[] = [];
  
  components.push(`
// MARK: - Reusable Components

@Composable
fun CircleAvatar(size: Dp) {
    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(Color.Gray.copy(alpha = 0.2f)),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = Icons.Default.Person,
            contentDescription = null,
            tint = Color.Gray
        )
    }
}

@Composable
fun HeroCard() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .height(160.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primary
        )
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = "Welcome back!",
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onPrimary
            )
            Text(
                text = "Here's what's happening today",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.8f)
            )
        }
    }
}`);
  
  return components.join('\n\n');
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
