import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { LearningStats } from '../types';
import { Trophy, Target, AlertCircle } from 'lucide-react';

interface StatsProps {
  stats: LearningStats;
}

const Stats: React.FC<StatsProps> = ({ stats }) => {
  const data = [
    { name: '正确', value: stats.correctCount, color: '#22c55e' },
    { name: '错题', value: stats.mistakeCount, color: '#ef4444' },
  ];

  // Prevent empty chart
  if (stats.totalReviewed === 0) {
     data.push({ name: '剩余', value: 1, color: '#f3f4f6' });
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-500" />
        本次学习统计
      </h3>
      
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="w-32 h-32 relative">
            <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={50}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
                >
                {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                   itemStyle={{ fontSize: '12px', fontWeight: 500 }}
                />
            </PieChart>
            </ResponsiveContainer>
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-sm font-bold text-gray-400">{stats.totalReviewed}</span>
             </div>
        </div>

        <div className="flex-1 w-full grid grid-cols-2 gap-4">
            <div className="bg-green-50 p-3 rounded-xl border border-green-100">
                <div className="flex items-center gap-2 text-green-700 text-xs font-semibold uppercase mb-1">
                    <Target className="w-3 h-3" /> 正确
                </div>
                <div className="text-2xl font-bold text-green-800">{stats.correctCount}</div>
            </div>
            <div className="bg-red-50 p-3 rounded-xl border border-red-100">
                <div className="flex items-center gap-2 text-red-700 text-xs font-semibold uppercase mb-1">
                    <AlertCircle className="w-3 h-3" /> 错题
                </div>
                <div className="text-2xl font-bold text-red-800">{stats.mistakeCount}</div>
            </div>
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-400 text-center">
         连胜纪录: <span className="text-orange-500 font-bold">{stats.streak} 🔥</span>
      </div>
    </div>
  );
};

export default Stats;