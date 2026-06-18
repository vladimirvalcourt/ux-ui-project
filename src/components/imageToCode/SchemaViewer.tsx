import { useAppStore } from '../../store/useAppStore';
import type { UINode } from '../../store/types';

export default function SchemaViewer() {
  const { currentSchema } = useAppStore();

  if (!currentSchema) {
    return (
      <div className="flex items-center justify-center h-full text-neutral-500 dark:text-neutral-400 text-sm">
        No schema available
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-auto custom-scrollbar p-4">
      <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3">
        Component Tree
      </h3>
      
      <div className="space-y-1">
        <TreeNode node={currentSchema.layoutTree} depth={0} />
      </div>
    </div>
  );
}

interface TreeNodeProps {
  node: UINode;
  depth: number;
}

function TreeNode({ node, depth }: TreeNodeProps) {
  const indentClass = `pl-${depth * 4}`;
  
  const typeColors: Record<string, string> = {
    container: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    'scroll-view': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
    text: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    image: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    avatar: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400',
    button: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    card: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    'nav-bar': 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400',
    'tab-bar': 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400',
    'status-bar': 'bg-gray-100 dark:bg-gray-800/30 text-gray-700 dark:text-gray-400',
  };

  return (
    <div className={indentClass}>
      <div className="flex items-center gap-2 py-1 px-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
        {/* Confidence Indicator */}
        <div className={`w-2 h-2 rounded-full ${
          node.confidence >= 0.9 ? 'bg-emerald-500' : 
          node.confidence >= 0.7 ? 'bg-amber-500' : 'bg-red-500'
        }`} />
        
        {/* Type Badge */}
        <span className={`text-xs px-2 py-0.5 rounded font-medium ${typeColors[node.type] || 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'}`}>
          {node.type}
        </span>
        
        {/* Label */}
        {node.label && (
          <span className="text-sm text-neutral-700 dark:text-neutral-300 truncate">
            {node.label}
          </span>
        )}
        
        {/* Child Count */}
        {node.children && node.children.length > 0 && (
          <span className="text-xs text-neutral-500 dark:text-neutral-400 ml-auto">
            {node.children.length} children
          </span>
        )}
      </div>
      
      {/* Recursively render children */}
      {node.children && node.children.length > 0 && (
        <div className="mt-1 space-y-1">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
