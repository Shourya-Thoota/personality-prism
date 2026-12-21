import React, { useState } from 'react';
import { motion } from "framer-motion";
import { Users, Calendar, TrendingUp, Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function UserSegmentation({ testResults }) {
  const [timeRange, setTimeRange] = useState('30');
  const [selectedType, setSelectedType] = useState('all');

  // Filter by time range
  const filterByDays = (days) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));
    return testResults.filter(r => new Date(r.created_date) >= cutoffDate);
  };

  const filteredResults = timeRange === 'all' ? testResults : filterByDays(timeRange);

  // Segment by personality type
  const typeSegments = {};
  filteredResults.forEach(result => {
    const type = result.personality_type;
    if (!typeSegments[type]) {
      typeSegments[type] = {
        count: 0,
        avgCompletionTime: 0,
        recentTests: [],
        users: []
      };
    }
    typeSegments[type].count++;
    typeSegments[type].recentTests.push(result.created_date);
    if (result.created_by) {
      typeSegments[type].users.push(result.created_by);
    }
  });

  // Calculate engagement metrics per segment
  Object.keys(typeSegments).forEach(type => {
    const segment = typeSegments[type];
    segment.uniqueUsers = new Set(segment.users).size;
    segment.testsPerUser = segment.uniqueUsers > 0 ? (segment.count / segment.uniqueUsers).toFixed(1) : 0;
    
    // Calculate activity trend (last 7 days vs previous 7 days)
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    const prev7Days = new Date();
    prev7Days.setDate(prev7Days.getDate() - 14);
    
    const recentCount = segment.recentTests.filter(d => new Date(d) >= last7Days).length;
    const previousCount = segment.recentTests.filter(d => {
      const date = new Date(d);
      return date >= prev7Days && date < last7Days;
    }).length;
    
    segment.trend = previousCount > 0 ? ((recentCount - previousCount) / previousCount * 100).toFixed(1) : 0;
  });

  const segmentData = Object.entries(typeSegments)
    .map(([type, data]) => ({ type, ...data }))
    .sort((a, b) => b.count - a.count);

  // Monthly cohort analysis
  const cohorts = {};
  filteredResults.forEach(result => {
    const date = new Date(result.created_date);
    const cohortKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!cohorts[cohortKey]) {
      cohorts[cohortKey] = {
        month: cohortKey,
        total: 0,
        types: {}
      };
    }
    cohorts[cohortKey].total++;
    cohorts[cohortKey].types[result.personality_type] = (cohorts[cohortKey].types[result.personality_type] || 0) + 1;
  });

  const cohortData = Object.values(cohorts).sort((a, b) => b.month.localeCompare(a.month)).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Time Range:</span>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>

          <div className="ml-auto text-sm text-gray-500">
            {filteredResults.length} total tests in selected range
          </div>
        </div>
      </div>

      {/* Segments Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-600" />
          User Segments by Personality Type
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Type</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Total Tests</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Unique Users</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Tests/User</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">7-Day Trend</th>
              </tr>
            </thead>
            <tbody>
              {segmentData.map((segment) => (
                <tr key={segment.type} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                        {segment.type}
                      </div>
                      <span className="font-medium text-gray-900">{segment.type}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">{segment.count}</td>
                  <td className="py-3 px-4 text-right text-gray-700">{segment.uniqueUsers}</td>
                  <td className="py-3 px-4 text-right text-gray-700">{segment.testsPerUser}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`inline-flex items-center gap-1 text-sm font-medium ${
                      segment.trend > 0 ? 'text-teal-600' : segment.trend < 0 ? 'text-rose-600' : 'text-gray-600'
                    }`}>
                      {segment.trend > 0 ? '+' : ''}{segment.trend}%
                      {segment.trend > 0 && <TrendingUp className="w-3 h-3" />}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Monthly Cohorts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-cyan-600" />
          Monthly Cohort Analysis
        </h3>
        
        <div className="space-y-4">
          {cohortData.map((cohort) => {
            const topType = Object.entries(cohort.types)
              .sort(([, a], [, b]) => b - a)[0];
            
            return (
              <div key={cohort.month} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <div className="flex-shrink-0 w-24">
                  <div className="text-sm font-semibold text-gray-900">{cohort.month}</div>
                  <div className="text-xs text-gray-500">{cohort.total} tests</div>
                </div>
                <div className="flex-grow">
                  <div className="h-8 bg-gray-200 rounded-lg overflow-hidden flex">
                    {Object.entries(cohort.types)
                      .sort(([, a], [, b]) => b - a)
                      .slice(0, 5)
                      .map(([type, count]) => {
                        const percentage = (count / cohort.total) * 100;
                        return (
                          <div
                            key={type}
                            className="bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs font-medium"
                            style={{ width: `${percentage}%` }}
                            title={`${type}: ${count} (${percentage.toFixed(1)}%)`}
                          >
                            {percentage > 8 && type}
                          </div>
                        );
                      })}
                  </div>
                </div>
                <div className="flex-shrink-0 text-right">
                  <div className="text-sm font-medium text-gray-900">Top: {topType?.[0]}</div>
                  <div className="text-xs text-gray-500">{topType?.[1]} tests</div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
