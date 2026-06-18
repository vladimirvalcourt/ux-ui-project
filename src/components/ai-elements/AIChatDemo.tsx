import { useState } from 'react';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
  PromptInputFooter,
  PromptInputTools,
  PromptInputActionMenu,
  PromptInputActionMenuTrigger,
  PromptInputActionMenuContent,
  PromptInputActionAddAttachments,
} from '@/components/ai-elements/PromptInput';
import {
  Message,
  MessageContent,
  MessageText,
  MessageActions,
  MessageAction,
} from '@/components/ai-elements/Message';
import { CodeBlock } from '@/components/ai-elements/CodeBlock';
import { CopyIcon, RefreshCwIcon } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  files?: Array<{ filename: string; url: string }>;
}

export default function AIChatDemo() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I can help you analyze designs and generate code. Upload an image or describe what you need.',
    },
  ]);
  const [status, setStatus] = useState<'idle' | 'submitted' | 'streaming'>('idle');

  const handleSubmit = async (message: { text: string; files: any[] }) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message.text,
      files: message.files.map(f => ({ filename: f.filename, url: f.url })),
    };

    setMessages(prev => [...prev, userMessage]);
    setStatus('submitted');

    // Simulate AI response
    setTimeout(() => {
      setStatus('streaming');
      
      setTimeout(() => {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I've analyzed your request. Here's what I found:

## Analysis

Your design looks great! I can see you're working with a modern UI pattern.

## Generated Code

\`\`\`tsx
import React from 'react';

export function Button({ children, variant = 'primary' }) {
  return (
    <button className={\`btn btn-\${variant}\`}>
      {children}
    </button>
  );
}
\`\`\`

## Design Tokens

- **Primary Color**: #3b82f6
- **Border Radius**: 8px
- **Spacing**: 16px

Would you like me to refine anything?`,
        };

        setMessages(prev => [...prev, assistantMessage]);
        setStatus('idle');
      }, 1500);
    }, 500);
  };

  return (
    <div className="flex flex-col h-full max-h-[600px] border rounded-lg bg-background">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <Message key={message.id} from={message.role}>
            <MessageContent>
              <MessageText content={message.content} />
              
              {message.files && message.files.length > 0 && (
                <div className="mt-2 flex gap-2">
                  {message.files.map((file, idx) => (
                    <img
                      key={idx}
                      src={file.url}
                      alt={file.filename}
                      className="max-w-[200px] rounded-md border"
                    />
                  ))}
                </div>
              )}

              <MessageActions>
                <MessageAction tooltip="Copy" onClick={() => navigator.clipboard.writeText(message.content)}>
                  <CopyIcon className="h-4 w-4" />
                </MessageAction>
                <MessageAction tooltip="Regenerate">
                  <RefreshCwIcon className="h-4 w-4" />
                </MessageAction>
              </MessageActions>
            </MessageContent>
          </Message>
        ))}
      </div>

      {/* Input Area */}
      <div className="border-t p-4">
        <PromptInput
          onSubmit={handleSubmit}
          accept="image/*"
          multiple
          className="w-full"
        >
          <PromptInputTextarea placeholder="Describe your design or upload an image..." />
          
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
            </PromptInputTools>
            
            <PromptInputSubmit status={status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
