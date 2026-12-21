import React, { useState, useEffect } from 'react';
import { invokeLegacyAIUnavailable } from "@/utils/legacyAI";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, Briefcase, Heart, TrendingUp, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function CoachingInsights({ user, personalityType, typeData, testResults, forumPosts, journalEntries }) {
  const [insights, setInsights] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    generateInsights();
  }, []);

  const generateInsights = async () => {
    setIsLoading(true);
    try {
      // Analyze forum topics
      const forumTopics = forumPosts.map(p => p.category).join(', ');
      const journalMoods = journalEntries.map(e => e.mood).filter(Boolean).join(', ');

      const result = await invokeLegacyAIUnavailable({
        prompt: `As an expert personality coach, analyze this ${personalityType} user and provide personalized insights.

User Profile:
- Type: ${personalityType} (${typeData?.name})
- Description: ${typeData?.description}
- Strengths: ${typeData?.strengths?.join(', ')}
- Challenges: ${typeData?.weaknesses?.join(', ')}
- Forum Topics: ${forumTopics || 'none yet'}
- Journal Moods: ${journalMoods || 'none yet'}
- Test Scores: ${JSON.stringify(testResults[0]?.scores || {})}

Provide actionable insights in these areas:

1. Personal Growth (2-3 specific action steps based on their type)
2. Career Development (2-3 career tips leveraging their strengths)
3. Relationships (2-3 relationship advice points for their type)
4. Key Focus Area (What should they prioritize right now?)

Be specific, actionable, and encouraging. Reference their personality traits.`,
        response_json_schema: {
          type: "object",
          properties: {
            personal_growth: {
              type: "array",
              items: { type: "string" }
            },
            career_development: {
              type: "array",
              items: { type: "string" }
            },
            relationships: {
              type: "array",
              items: { type: "string" }
            },
            key_focus: { type: "string" }
          }
        }
      });

      setInsights(result);
    } catch (error) {
      toast.error("Failed to generate insights");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !insights) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Analyzing your profile and generating personalized insights...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Focus Area */}
      <Card className="bg-gradient-to-br from-violet-500 to-purple-600 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Your Key Focus Right Now
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-violet-50 leading-relaxed">{insights.key_focus}</p>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Personal Growth */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Personal Growth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.personal_growth?.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Badge className="mt-1 bg-emerald-100 text-emerald-700 border-0 flex-shrink-0">
                  {idx + 1}
                </Badge>
                <p className="text-sm text-gray-700 leading-relaxed">{item}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Career Development */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Briefcase className="w-5 h-5 text-blue-600" />
              Career Development
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.career_development?.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Badge className="mt-1 bg-blue-100 text-blue-700 border-0 flex-shrink-0">
                  {idx + 1}
                </Badge>
                <p className="text-sm text-gray-700 leading-relaxed">{item}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Relationships */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="w-5 h-5 text-pink-600" />
              Relationships
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.relationships?.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Badge className="mt-1 bg-pink-100 text-pink-700 border-0 flex-shrink-0">
                  {idx + 1}
                </Badge>
                <p className="text-sm text-gray-700 leading-relaxed">{item}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button
          onClick={generateInsights}
          disabled={isLoading}
          variant="outline"
          className="border-violet-200 text-violet-700 hover:bg-violet-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Generate Fresh Insights
        </Button>
      </div>
    </div>
  );
}
