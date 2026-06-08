import React from "react";

const StatsCard = ({ title, value, icon, bgColor, isLoading, sub, trend, trendColor }) => {

  if (isLoading) {
    return (
      <div className="p-6 rounded-2xl bg-white shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-3 w-24 bg-slate-200 rounded animate-pulse" />
          <div className="h-10 w-10 bg-slate-200 rounded-xl animate-pulse" />
        </div>
        <div className="h-8 w-32 bg-slate-200 rounded animate-pulse" />
        <div className="h-3 w-20 bg-slate-100 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className={`group p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all duration-200 ${bgColor}`}>
      <div className="flex items-start justify-between">
        <div className="space-y-1 flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
          <h2 className="text-2xl font-bold text-slate-900 truncate">{value}</h2>
          {sub && (
            <p className="text-xs text-slate-400 font-medium">{sub}</p>
          )}
          {trend && (
            <p className={`text-xs font-semibold mt-1 ${trendColor || "text-slate-500"}`}>
              {trend}
            </p>
          )}
        </div>
        <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-xl group-hover:bg-indigo-100 transition-colors duration-200 flex-shrink-0 ml-3">
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;