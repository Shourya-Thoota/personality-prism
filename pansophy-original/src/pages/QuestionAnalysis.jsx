import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyzeQuestions, generateQuestionExplanations, assessQuestionQuality } from "@/components/test/QuestionAnalysisHelper";
import { questions } from "@/components/test/questionsData";
import { Loader2, CheckCircle2, AlertCircle, Lightbulb, TrendingUp, Shield, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function QuestionAnalysis() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const result = await analyzeQuestions();
      setAnalysis(result);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate quality metrics for current questions
  const currentQualityMetrics = questions.map(q => ({
    ...q,
    quality: assessQuestionQuality(q)
  }));

  const avgQuality = currentQualityMetrics.reduce((sum, q) => sum + q.quality.overall, 0) / currentQualityMetrics.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-emerald-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Question Analysis</h1>
          <p className="text-gray-600">Analyze and improve personality test questions using AI</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{questions.length}</p>
                <p className="text-xs text-gray-500">Total Questions</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{(avgQuality * 100).toFixed(0)}%</p>
                <p className="text-xs text-gray-500">Avg Quality Score</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Shield className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">4</p>
                <p className="text-xs text-gray-500">Dimensions</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Eye className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">15</p>
                <p className="text-xs text-gray-500">Per Dimension</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Action Button */}
        {!analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="p-8 text-center">
              <Lightbulb className="w-16 h-16 mx-auto mb-4 text-violet-500" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Run AI Analysis</h2>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Use advanced AI to analyze all questions for clarity, bias, effectiveness, and get 
                detailed recommendations for improvements. This will provide psychological insights 
                and best practices for each personality dimension.
              </p>
              <Button
                onClick={runAnalysis}
                disabled={loading}
                size="lg"
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Questions...
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-5 h-5 mr-2" />
                    Start AI Analysis
                  </>
                )}
              </Button>
            </Card>
          </motion.div>
        )}

        {/* Analysis Results */}
        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-6 mb-6">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="EI">E/I</TabsTrigger>
                  <TabsTrigger value="SN">S/N</TabsTrigger>
                  <TabsTrigger value="TF">T/F</TabsTrigger>
                  <TabsTrigger value="JP">J/P</TabsTrigger>
                  <TabsTrigger value="recommendations">Tips</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <div className="space-y-6">
                    {/* Best Practices */}
                    <Card className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        Best Practices for MBTI Questions
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Clarity</h4>
                            <p className="text-sm text-gray-600">{analysis.best_practices?.clarity}</p>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Behavioral Framing</h4>
                            <p className="text-sm text-gray-600">{analysis.best_practices?.behavioral_framing}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Balance</h4>
                            <p className="text-sm text-gray-600">{analysis.best_practices?.balance}</p>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Cultural Neutrality</h4>
                            <p className="text-sm text-gray-600">{analysis.best_practices?.cultural_neutrality}</p>
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Common Biases */}
                    <Card className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <AlertCircle className="w-6 h-6 text-amber-600" />
                        Common Biases to Avoid
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Social Desirability</h4>
                            <p className="text-sm text-gray-600">{analysis.common_biases?.social_desirability}</p>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Cultural & Gender Bias</h4>
                            <p className="text-sm text-gray-600">{analysis.common_biases?.cultural_gender}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Ambiguity</h4>
                            <p className="text-sm text-gray-600">{analysis.common_biases?.ambiguity}</p>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Leading Questions</h4>
                            <p className="text-sm text-gray-600">{analysis.common_biases?.leading_questions}</p>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                </TabsContent>

                {/* Dimension Tabs */}
                {['EI', 'SN', 'TF', 'JP'].map(dim => (
                  <TabsContent key={dim} value={dim}>
                    <div className="space-y-6">
                      {analysis.dimensions?.[dim] && (
                        <>
                          <Card className="p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                              {generateQuestionExplanations(dim).title}
                            </h3>
                            <p className="text-gray-600 mb-4">{analysis.dimensions[dim].what_it_measures}</p>
                            <div className="bg-violet-50 border border-violet-100 rounded-lg p-4">
                              <h4 className="font-semibold text-violet-900 mb-2">Effectiveness Factors</h4>
                              <p className="text-sm text-violet-800">{analysis.dimensions[dim].effectiveness_factors}</p>
                            </div>
                          </Card>

                          <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Improved Example Questions</h3>
                            <div className="space-y-4">
                              {analysis.dimensions[dim].improved_questions?.map((q, idx) => (
                                <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:border-violet-300 transition-colors">
                                  <p className="font-medium text-gray-900 mb-3">{q.text}</p>
                                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                                    <div>
                                      <span className="font-semibold text-violet-600">Measures:</span>
                                      <p className="text-gray-600 mt-1">{q.measures}</p>
                                    </div>
                                    <div>
                                      <span className="font-semibold text-emerald-600">Why Effective:</span>
                                      <p className="text-gray-600 mt-1">{q.why_effective}</p>
                                    </div>
                                    <div className="md:col-span-2">
                                      <span className="font-semibold text-blue-600">Bias Avoidance:</span>
                                      <p className="text-gray-600 mt-1">{q.bias_avoidance}</p>
                                    </div>
                                    <div>
                                      <span className="font-semibold text-gray-600">Difficulty:</span>
                                      <span className="ml-2 text-gray-600">{q.difficulty}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Card>

                          <Card className="p-6">
                            <h4 className="font-semibold text-gray-900 mb-2">Difficulty Progression Strategy</h4>
                            <p className="text-sm text-gray-600">{analysis.dimensions[dim].difficulty_strategy}</p>
                          </Card>
                        </>
                      )}
                    </div>
                  </TabsContent>
                ))}

                <TabsContent value="recommendations">
                  <div className="space-y-6">
                    <Card className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Implementation Tips</h3>
                      <p className="text-gray-600 whitespace-pre-line">{analysis.implementation_tips}</p>
                    </Card>
                    <Card className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Validation Recommendations</h3>
                      <p className="text-gray-600 whitespace-pre-line">{analysis.validation_recommendations}</p>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="mt-6 text-center">
                <Button
                  onClick={() => {
                    setAnalysis(null);
                    setActiveTab("overview");
                  }}
                  variant="outline"
                >
                  Run New Analysis
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current Questions Quality */}
        <Card className="p-6 mt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Current Questions Quality Assessment</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {currentQualityMetrics.map(q => (
              <div key={q.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{q.text}</p>
                  <p className="text-xs text-gray-500">Dimension: {q.dimension} | Difficulty: {q.difficulty}</p>
                </div>
                <div className="ml-4 text-right">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${
                      q.quality.overall >= 0.8 ? 'text-emerald-600' :
                      q.quality.overall >= 0.6 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {(q.quality.overall * 100).toFixed(0)}%
                    </span>
                    {q.quality.overall >= 0.8 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}