import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { personalityTypes } from "@/components/test/personalityData";
import { isMobileApp } from "@/utils/mobileApp";

const DOWNLOAD_UNAVAILABLE_MESSAGE = "Downloading files isn't supported in the app version yet. Please use the website to export.";

export default function ExportReports({ testResults }) {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    if (isMobileApp()) { toast.error(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    setExporting(true);

    try {
      // Prepare CSV data
      const headers = [
        'Date',
        'Personality Type',
        'Variant',
        'Type Name',
        'Extraversion %',
        'Introversion %',
        'Intuition %',
        'Sensing %',
        'Thinking %',
        'Feeling %',
        'Judging %',
        'Perceiving %',
        'User Email'
      ];

      const rows = testResults.map(result => [
        new Date(result.created_date).toISOString().split('T')[0],
        result.personality_type,
        result.variant || 'N/A',
        personalityTypes[result.personality_type]?.name || result.personality_type,
        result.scores?.extraversion || 0,
        result.scores?.introversion || 0,
        result.scores?.intuition || 0,
        result.scores?.sensing || 0,
        result.scores?.thinking || 0,
        result.scores?.feeling || 0,
        result.scores?.judging || 0,
        result.scores?.perceiving || 0,
        result.created_by || 'Anonymous'
      ]);

      // Create CSV content
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `personality-test-analytics-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Failed to export CSV');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  const exportSummaryReport = () => {
    if (isMobileApp()) { toast.error(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    setExporting(true);

    try {
      // Calculate summary statistics
      const typeDistribution = {};
      testResults.forEach(result => {
        const type = result.personality_type;
        typeDistribution[type] = (typeDistribution[type] || 0) + 1;
      });

      const totalTests = testResults.length;
      const uniqueUsers = new Set(testResults.map(r => r.created_by).filter(Boolean)).size;
      
      // Monthly breakdown
      const monthlyData = {};
      testResults.forEach(result => {
        const month = new Date(result.created_date).toISOString().substring(0, 7);
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      });

      // Generate text report
      const report = `
PERSONALITY TEST ANALYTICS SUMMARY REPORT
Generated: ${new Date().toLocaleString()}
=================================================

OVERVIEW
--------
Total Completions: ${totalTests}
Unique Users: ${uniqueUsers}
Date Range: ${new Date(testResults[testResults.length - 1]?.created_date).toLocaleDateString()} - ${new Date(testResults[0]?.created_date).toLocaleDateString()}

PERSONALITY TYPE DISTRIBUTION
-----------------------------
${Object.entries(typeDistribution)
  .sort(([, a], [, b]) => b - a)
  .map(([type, count]) => {
    const percentage = ((count / totalTests) * 100).toFixed(1);
    const name = personalityTypes[type]?.name || type;
    return `${type.padEnd(6)} ${name.padEnd(30)} ${count.toString().padStart(5)} tests (${percentage}%)`;
  })
  .join('\n')}

MONTHLY BREAKDOWN
-----------------
${Object.entries(monthlyData)
  .sort(([a], [b]) => b.localeCompare(a))
  .slice(0, 12)
  .map(([month, count]) => `${month}: ${count} completions`)
  .join('\n')}

TOP 5 PERSONALITY TYPES
-----------------------
${Object.entries(typeDistribution)
  .sort(([, a], [, b]) => b - a)
  .slice(0, 5)
  .map(([type, count], index) => {
    const percentage = ((count / totalTests) * 100).toFixed(1);
    return `${index + 1}. ${type} - ${personalityTypes[type]?.name}: ${count} (${percentage}%)`;
  })
  .join('\n')}

=================================================
End of Report
`;

      // Download file
      const blob = new Blob([report], { type: 'text/plain;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `personality-test-summary-${new Date().toISOString().split('T')[0]}.txt`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Summary report exported successfully');
    } catch (error) {
      toast.error('Failed to export summary');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200/50">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Download className="w-6 h-6 text-teal-600" />
        Export Analytics Reports
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border border-blue-200/50">
          <FileSpreadsheet className="w-10 h-10 text-blue-600 mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 mb-2">Detailed CSV Export</h4>
          <p className="text-sm text-gray-600 mb-4">
            Export all test results with complete data including scores, dates, and user information
          </p>
          <Button 
            onClick={exportToCSV}
            disabled={exporting || testResults.length === 0}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        <div className="p-6 bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl border border-teal-200/50">
          <FileText className="w-10 h-10 text-teal-600 mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 mb-2">Summary Report</h4>
          <p className="text-sm text-gray-600 mb-4">
            Generate a comprehensive text summary with key statistics and insights
          </p>
          <Button 
            onClick={exportSummaryReport}
            disabled={exporting || testResults.length === 0}
            className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700"
          >
            <FileText className="w-4 h-4 mr-2" />
            Export Summary
          </Button>
        </div>
      </div>

      {testResults.length === 0 && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
          <p className="text-sm text-amber-800">
            No data available to export. Complete some tests first.
          </p>
        </div>
      )}
    </div>
  );
}