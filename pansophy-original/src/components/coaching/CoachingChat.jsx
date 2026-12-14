import React, { useState, useRef, useEffect } from 'react';
import { invokeLegacyAIUnavailable } from "@/utils/legacyAI";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Sparkles, Loader2 } from "lucide-react";
import PansophyLogo from "@/components/PansophyLogo";
import { toast } from "sonner";

const quickPrompts = [
  "How can I improve my communication skills?",
  "What career paths suit my personality?",
  "Help me with work-life balance",
  "Tips for better relationships",
  "How to leverage my strengths?",
  "Dealing with my weaknesses",
];

export default function CoachingChat({ user, personalityType, typeData, testResults, forumPosts, journalEntries }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hello! I'm your AI coach, specialized in helping ${personalityType} personalities like yourself. I've reviewed your profile and I'm here to provide personalized guidance on personal growth, career development, and relationships. What would you like to work on today?`
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (messageText) => {
    const userMessage = messageText || input.trim();
    if (!userMessage) return;

    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      // Build context about the user
      const userContext = `
User Profile:
- Personality Type: ${personalityType} (${typeData?.name})
- Type Description: ${typeData?.tagline}
- Key Traits: ${typeData?.description?.substring(0, 200)}
- Strengths: ${typeData?.strengths?.slice(0, 3).join(', ')}
- Challenges: ${typeData?.weaknesses?.slice(0, 3).join(', ')}
- Forum Activity: ${forumPosts.length} posts (topics: ${forumPosts.slice(0, 3).map(p => p.category).join(', ')})
- Journal Entries: ${journalEntries.length} entries
- Recent Test Scores: ${testResults[0] ? JSON.stringify(testResults[0].scores) : 'N/A'}
`;

      const conversationHistory = messages.map(m => `${m.role}: ${m.content}`).join('\n');

      const result = await invokeLegacyAIUnavailable({
        prompt: `You are an expert personality coach specializing in personality self-reflection. You provide actionable, specific advice.

${userContext}

Conversation so far:
${conversationHistory}

User's question: ${userMessage}

Provide a helpful, personalized response (2-3 paragraphs) that:
1. Acknowledges their specific personality type traits
2. Gives concrete, actionable advice
3. References their strengths and how to leverage them
4. Is encouraging and supportive

Keep your response concise and practical.`,
        response_json_schema: {
          type: "object",
          properties: {
            response: { type: "string" }
          }
        }
      });

      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: result.response 
      }]);
    } catch (error) {
      toast.error("Failed to get response. Please try again.");
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I apologize, but I'm having trouble responding right now. Please try again." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick Prompts */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-600" />
            Quick Topics
          </h3>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-violet-50 hover:border-violet-300 transition-colors"
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <Card className="h-[500px] flex flex-col">
        <CardContent className="flex-1 overflow-y-auto pt-6 space-y-4">
          {messages.map((message, idx) => (
            <div
              key={idx}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-white">
                      <PansophyLogo size={24} rounded="full" />
                    </div>
                    <span className="text-xs font-medium text-gray-600">AI Coach</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <Loader2 className="w-5 h-5 text-violet-600 animate-spin" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything about personal growth, career, or relationships..."
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              disabled={isLoading}
            />
            <Button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="bg-gradient-to-r from-violet-600 to-purple-600 h-auto"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </Card>
    </div>
  );
}