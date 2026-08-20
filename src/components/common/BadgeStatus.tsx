import React from 'react';
import { AssetStatus, AssetCondition, CriticalityLevel, WorkOrderStatus, SlaStatus, InspectionResultStatus } from '../../types';

interface BadgeProps {
  status?: string | AssetStatus | AssetCondition | CriticalityLevel | WorkOrderStatus | SlaStatus | InspectionResultStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const BadgeStatus: React.FC<BadgeProps> = ({ status, size = 'md' }) => {
  if (!status) return null;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-semibold rounded',
    md: 'px-2.5 py-1 text-xs font-bold rounded-md tracking-wider',
    lg: 'px-3 py-1.5 text-sm font-bold rounded-lg tracking-wider'
  };

  let colorStyle = 'bg-gray-100 text-gray-800 border border-gray-300';

  // Asset Status
  if (status === 'ACTIVE') {
    colorStyle = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  } else if (status === 'INACTIVE') {
    colorStyle = 'bg-slate-100 text-slate-700 border border-slate-300';
  } else if (status === 'UNDER MAINTENANCE') {
    colorStyle = 'bg-amber-50 text-amber-700 border border-amber-300';
  } else if (status === 'DAMAGED') {
    colorStyle = 'bg-rose-50 text-rose-700 border border-rose-300 animate-pulse';
  } else if (status === 'LOST') {
    colorStyle = 'bg-purple-50 text-purple-700 border border-purple-300';
  } else if (status === 'RETIRED' || status === 'DISPOSED') {
    colorStyle = 'bg-gray-200 text-gray-700 border border-gray-400';
  } else if (status === 'TRANSFERRED') {
    colorStyle = 'bg-sky-50 text-sky-700 border border-sky-300';
  }

  // Asset Condition & Criticality
  else if (status === 'GOOD' || status === 'PASS') {
    colorStyle = 'bg-emerald-50 text-emerald-800 border border-emerald-200';
  } else if (status === 'FAIR' || status === 'PASS WITH NOTE' || status === 'WARNING' || status === 'LOW STOCK') {
    colorStyle = 'bg-amber-50 text-amber-800 border border-amber-300';
  } else if (status === 'POOR' || status === 'HIGH') {
    colorStyle = 'bg-orange-50 text-orange-800 border border-orange-300';
  } else if (status === 'CRITICAL' || status === 'FAIL' || status === 'OVERDUE' || status === 'OUT OF STOCK' || status === 'EMERGENCY') {
    colorStyle = 'bg-rose-100 text-rose-800 border border-rose-400 font-extrabold';
  } else if (status === 'LOW') {
    colorStyle = 'bg-blue-50 text-blue-700 border border-blue-200';
  }

  // Work Order Status
  else if (status === 'NEW') {
    colorStyle = 'bg-indigo-50 text-indigo-700 border border-indigo-200';
  } else if (status === 'APPROVED') {
    colorStyle = 'bg-cyan-50 text-cyan-700 border border-cyan-200';
  } else if (status === 'ASSIGNED') {
    colorStyle = 'bg-sky-50 text-sky-700 border border-sky-200';
  } else if (status === 'IN PROGRESS') {
    colorStyle = 'bg-blue-50 text-blue-800 border border-blue-300 font-bold';
  } else if (status === 'WAITING PART') {
    colorStyle = 'bg-amber-50 text-amber-800 border border-amber-300';
  } else if (status === 'COMPLETED') {
    colorStyle = 'bg-teal-50 text-teal-800 border border-teal-300';
  } else if (status === 'QC INSPECTION') {
    colorStyle = 'bg-purple-50 text-purple-800 border border-purple-300';
  } else if (status === 'VERIFIED' || status === 'CLOSED') {
    colorStyle = 'bg-emerald-100 text-emerald-800 border border-emerald-300';
  }

  // SLA
  else if (status === 'ON TIME') {
    colorStyle = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  }

  return (
    <span className={`inline-flex items-center gap-1 uppercase whitespace-nowrap shadow-xs ${sizeClasses[size]} ${colorStyle}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75"></span>
      {status}
    </span>
  );
};
