# Cult UI Components - Integration Guide

This document describes the cult-ui components that have been integrated into your UX:UI Studio project.

## 📦 What Was Added

### 1. Core AI Chat Components

#### **PromptInput** (`src/components/ai-elements/PromptInput.tsx`)
A sophisticated prompt input component with advanced features:
- ✅ File attachments (drag & drop, paste support)
- ✅ Keyboard shortcuts (Enter to submit, Shift+Enter for new line)
- ✅ Backspace to remove last attachment when empty
- ✅ File validation (max files, file size, accepted types)
- ✅ Global drop zones (optional)
- ✅ Controlled/uncontrolled modes via context provider
- ✅ Action menu for adding attachments

**Key Features:**
```tsx
<PromptInput
  onSubmit={(message) => {
    console.log(message.text); // User's text input
    console.log(message.files); // Attached files
  }}
  accept="image/*"
  multiple
  maxFiles={5}
  maxFileSize={10 * 1024 * 1024} // 10MB
>
  <PromptInputTextarea placeholder="Type your message..." />
  <PromptInputFooter>
    <PromptInputTools>
      <PromptInputActionMenu>
        <PromptInputActionMenuTrigger />
        <PromptInputActionMenuContent>
          <PromptInputActionAddAttachments />
        </PromptInputActionMenuContent>
      </PromptInputActionMenu>
    </PromptInputTools>
    <PromptInputSubmit status="idle" />
  </PromptInputFooter>
</PromptInput>
```

#### **Message** (`src/components/ai-elements/Message.tsx`)
Rich message rendering component with markdown support:
- ✅ User/assistant differentiation
- ✅ Markdown rendering via Streamdown
- ✅ Action buttons (copy, regenerate, etc.)
- ✅ Tooltips and keyboard shortcuts
- ✅ Attachment display

**Usage:**
```tsx
<Message from="assistant">
  <MessageContent>
    <MessageText content="Your **markdown** content here" />
    <MessageActions>
      <MessageAction tooltip="Copy">
        <CopyIcon className="h-4 w-4" />
      </MessageAction>
    </MessageActions>
  </MessageContent>
</Message>
```

#### **CodeBlock** (`src/components/ai-elements/CodeBlock.tsx`)
Enhanced code display with syntax highlighting:
- ✅ Shiki syntax highlighting (better than basic highlighting)
- ✅ Line numbers (optional)
- ✅ Copy functionality
- ✅ Language selection
- ✅ Dark/light theme support
- ✅ Caching for performance

**Usage:**
```tsx
<CodeBlock
  code={`function hello() {\n  return "world";\n}`}
  language="typescript"
  showLineNumbers
/>
```

### 2. Base UI Components

All components follow shadcn/ui patterns and are fully customizable:

- ✅ **Button** (`src/components/ui/button.tsx`) - Multiple variants and sizes
- ✅ **Tooltip** (`src/components/ui/tooltip.tsx`) - Radix UI based
- ✅ **Dropdown Menu** (`src/components/ui/dropdown-menu.tsx`) - Accessible menus
- ✅ **Select** (`src/components/ui/select.tsx`) - Custom select with search
- ✅ **Hover Card** (`src/components/ui/hover-card.tsx`) - Hover-triggered content
- ✅ **Command** (`src/components/ui/command.tsx`) - Command palette (cmdk)
- ✅ **Input Group** (`src/components/ui/input-group.tsx`) - Composable inputs
- ✅ **Spinner** (`src/components/ui/spinner.tsx`) - Loading indicator

### 3. Utilities

- ✅ **cn()** function (`src/lib/utils.ts`) - Tailwind class merging with clsx + tailwind-merge

## 🎯 Integration Examples

### Example 1: Simple Chat Interface

See `src/components/ai-elements/AIChatDemo.tsx` for a complete working example.

### Example 2: Image-to-Code Workflow Integration

Replace your current chat interface in the Image-to-Code workflow:

```tsx
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
  PromptInputFooter,
  PromptInputTools,
} from '@/components/ai-elements/PromptInput';
import {
  Message,
  MessageContent,
  MessageText,
} from '@/components/ai-elements/Message';

// In your ImageToCodeWorkflow component:
function ImageToCodeWorkflow() {
  const [messages, setMessages] = useState([]);
  
  const handleSubmit = async ({ text, files }) => {
    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: text, files }]);
    
    // Call your AI service
    const response = await analyzeImage(files[0], text);
    
    // Add assistant message
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: response.analysis 
    }]);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <Message key={idx} from={msg.role}>
            <MessageContent>
              <MessageText content={msg.content} />
            </MessageContent>
          </Message>
        ))}
      </div>
      
      {/* Input */}
      <div className="border-t p-4">
        <PromptInput onSubmit={handleSubmit} accept="image/*">
          <PromptInputTextarea placeholder="Upload an image..." />
          <PromptInputFooter>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
```

### Example 3: Code Display with Syntax Highlighting

```tsx
import { CodeBlock } from '@/components/ai-elements/CodeBlock';

function CodeViewer({ code, language }) {
  return (
    <CodeBlock
      code={code}
      language={language || 'typescript'}
      showLineNumbers
    />
  );
}
```

## 🔧 Dependencies Installed

```json
{
  "ai": "^4.x",                    // Vercel AI SDK types
  "streamdown": "^1.x",            // Markdown rendering
  "shiki": "^1.x",                 // Syntax highlighting
  "nanoid": "^5.x",                // ID generation
  "cmdk": "^1.x",                  // Command palette
  "lucide-react": "^0.x",          // Icons
  "@radix-ui/react-*": "latest",   // Radix primitives
  "class-variance-authority": "^0.x", // Component variants
  "clsx": "^2.x",                  // Class merging
  "tailwind-merge": "^2.x"         // Tailwind class merging
}
```

## 🎨 Styling

The components use Tailwind CSS with semantic color tokens. Make sure your `tailwind.config.js` includes these colors:

```js
module.exports = {
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
    },
  },
}
```

## 🚀 Next Steps

1. **Test the demo**: Import `AIChatDemo` component to see everything in action
2. **Integrate into workflows**: Replace existing chat interfaces in Image-to-Code, Improve Mode, etc.
3. **Customize styling**: Adjust colors and spacing to match your design system
4. **Add more components**: Consider adding other cult-ui components like:
   - Agent component for multi-agent workflows
   - Artifact component for live previews
   - Sources component for citations
   - Reasoning component for chain-of-thought

## 📝 Notes

- All components are TypeScript-first with full type safety
- Components are optimized for performance (memoization, caching)
- Accessibility is built-in (ARIA labels, keyboard navigation)
- Dark mode support is automatic via Tailwind's dark variant
- Components work without the full AI SDK - they're UI-only

## 🔗 Resources

- [Cult UI Original Repository](https://github.com/vladimirvalcourt/cult-ui)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [Streamdown Documentation](https://github.com/streamdown/streamdown)
- [Shiki Documentation](https://shiki.style/)
