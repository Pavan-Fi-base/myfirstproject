'use client';

import { useState, useTransition } from 'react';
import { executeCode } from '@/lib/actions';
import { summarizeRequest } from '@/ai/flows/summarize-request';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Sparkles, Trash2, Loader2, Bot } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

const defaultCode = `// Welcome to Node Explorer!
// Write your JavaScript code here and click "Run Code".
// You can also generate an AI summary of your code.

function greet(name) {
  return \`Hello, \${name}! Welcome to the server-side JS environment.\`;
}

const message = greet('Developer');
console.log(message);

// Try logging an object
const user = { id: 1, name: 'John Doe', role: 'admin' };
console.log('User object:', user);
`;

export default function NodeExplorer() {
  const [code, setCode] = useState<string>(defaultCode);
  const [output, setOutput] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [isExecuting, startCodeTransition] = useTransition();
  const [isSummarizing, startSummaryTransition] = useTransition();
  const { toast } = useToast();

  const handleRunCode = () => {
    startCodeTransition(async () => {
      const result = await executeCode(code);
      if (result) {
        let fullOutput = result.output;
        if (result.error) {
          fullOutput += `\n\n--- EXECUTION ERROR ---\n${result.error}`;
        }
        setOutput(fullOutput);
      } else {
        setOutput('Execution failed to return a result.');
      }
    });
  };

  const handleGenerateSummary = () => {
    if (!code.trim()) {
        toast({
            title: "Cannot summarize",
            description: "Code editor is empty.",
            variant: "destructive",
        })
        return;
    }
    startSummaryTransition(async () => {
      try {
        const result = await summarizeRequest({ code });
        setSummary(result.summary);
      } catch (error) {
        setSummary('Failed to generate summary.');
        toast({
            title: "AI Summary Error",
            description: "Could not generate summary. Please check the server logs for details.",
            variant: "destructive",
        })
      }
    });
  };
  
  const handleClearCode = () => {
      setCode('');
      setOutput('');
  }

  return (
    <div className="flex h-full flex-col md:flex-row gap-4 p-4">
      <Card className="flex-1 flex flex-col min-h-0 shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between py-3">
          <CardTitle className="text-lg font-headline">Code Editor</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleClearCode} aria-label="Clear Code">
                <Trash2 className="h-4 w-4" />
            </Button>
            <Button onClick={handleGenerateSummary} disabled={isSummarizing} variant="outline">
              {isSummarizing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              AI Summary
            </Button>
            <Button onClick={handleRunCode} disabled={isExecuting}>
              {isExecuting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
              Run Code
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0 p-0">
          <Textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter your Node.js code here..."
            className="flex-1 w-full font-code text-sm bg-gray-900 dark:bg-gray-900 text-gray-100 rounded-b-lg p-4 focus-visible:ring-accent resize-none border-0"
            style={{ colorScheme: 'dark' }}
          />
        </CardContent>
      </Card>
      
      <div className="flex-1 flex flex-col min-h-0">
        <Tabs defaultValue="output" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="summary">AI Summary</TabsTrigger>
          </TabsList>
          <TabsContent value="output" className="flex-1 mt-2 overflow-hidden">
            <Card className="h-full shadow-lg">
                <CardContent className="h-full p-0">
                    <ScrollArea className="h-full">
                        <pre className="text-sm font-code bg-gray-900 dark:bg-gray-900 text-gray-100 p-4 rounded-md h-full w-full min-h-full whitespace-pre-wrap break-words">
                            <code>{isExecuting ? 'Executing...' : (output || 'Output will be shown here...')}</code>
                        </pre>
                    </ScrollArea>
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="summary" className="flex-1 mt-2 overflow-hidden">
            <Card className="h-full shadow-lg">
                <CardContent className="p-4 h-full">
                  <ScrollArea className="h-full">
                    {isSummarizing ? (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <span>Generating summary...</span>
                        </div>
                      </div>
                    ) : (
                      summary ? (
                         <div className="space-y-4">
                            <div className="flex items-center gap-3 text-lg font-semibold text-primary">
                                <Bot className="h-7 w-7"/>
                                <h3 className="font-headline">AI-Generated Summary</h3>
                            </div>
                            <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed">{summary}</p>
                         </div>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          <p>Click "AI Summary" to generate a summary of your code.</p>
                        </div>
                      )
                    )}
                  </ScrollArea>
                </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
