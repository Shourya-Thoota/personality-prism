import React from 'react';
import { motion } from "framer-motion";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Calendar } from "lucide-react";
import { personalityTypes } from "@/components/test/personalityData";

export default function TrendAnalysis({ testResults }) {
  // Group results by month and type
  const monthlyData = {};
  
  testResults.forEach(result => {
    const date = new Date(result.created_date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: monthKey,
        total: 0,
        types: {}
      };
    }
    
    monthlyData[monthKey].total++;
    const type = result.personality_type;
    monthlyData[monthKey].types[type] = (monthlyData[monthKey].types[type] || 0) + 1;
  });

  // Get top 5 most common types overall
  const typeDistribution = {};
  testResults.forEach(r => {
    typeDistribution[r.personality_type] = (typeDistribution[r.personality_type] || 0) + 1;
  });
  
  const topTypes = Object.entries(typeDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([type]) => type);

  // Format data for chart
  const trendData = Object.values(monthlyData)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12) // Last 12 months
    .map(item => {
      const formatted = {
        month: new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        total: item.total
      };
      
      topTypes.forEach(type => {
        formatted[type] = item.types[type] || 0;
      });
      
      return formatted;
    });

  const colors = ['#3B82F6', '#06B6D4', '#14B8A6', '#10B981', '#F59E0B'];

  return (
    <div className="space-y-6">
      {/* Overall Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          Overall Completion Trend
        </h3>
        
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="total" 
              stroke="#3B82F6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#totalGradient)" 
              name="Total Completions"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Type-specific trends */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-cyan-600" />
          Top 5 Personality Type Trends
        </h3>
        
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
            />
            <Legend />
            {topTypes.map((type, index) => (
              <Line
                key={type}
                type="monotone"
                dataKey={type}
                stroke={colors[index]}
                strokeWidth={2}
                name={`${type} - ${personalityTypes[type]?.name}`}
                dot={{ fill: colors[index], r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Growth Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6">Growth Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topTypes.map((type, index) => {
            const firstMonth = trendData[0]?.[type] || 0;
            const lastMonth = trendData[trendData.length - 1]?.[type] || 0;
            const growth = firstMonth > 0 ? ((lastMonth - firstMonth) / firstMonth * 100) : 0;
            
            return (
              <div key={type} className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: colors[index] }}
                  >
                    {type}
                  </div>
                  <span className="font-semibold text-gray-900">{type}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {firstMonth} → {lastMonth} completions
                </div>
                <div className={`text-lg font-bold mt-1 ${growth >= 0 ? 'text-teal-600' : 'text-rose-600'}`}>
                  {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
