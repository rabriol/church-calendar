import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { translateEventContent } from '../utils/translateEvent';

const FundraiserProgress = ({
  goal,
  current,
  deadline,
  donateUrl,
  donateButtonText,
  compact = false
}) => {
  // Always use USD
  const displayCurrency = 'USD';
  const { language } = useLanguage();
  const percentage = Math.min(Math.round((current / goal) * 100), 100);
  const remaining = Math.max(goal - current, 0);

  // Calculate days remaining if deadline is provided
  let daysRemaining = null;
  if (deadline) {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate - today;
    daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Color coding based on progress
  const getProgressColor = () => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    if (percentage >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getProgressTextColor = () => {
    if (percentage >= 100) return 'text-green-700';
    if (percentage >= 75) return 'text-blue-700';
    if (percentage >= 50) return 'text-yellow-700';
    if (percentage >= 25) return 'text-orange-700';
    return 'text-red-700';
  };

  // Format currency (always USD)
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: displayCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getLabel = (key) => {
    const labels = {
      pt: {
        goal: 'Meta',
        raised: 'Arrecadado',
        remaining: 'Faltam',
        daysLeft: 'dias restantes',
        dayLeft: 'dia restante',
        donate: 'Doar'
      },
      en: {
        goal: 'Goal',
        raised: 'Raised',
        remaining: 'Remaining',
        daysLeft: 'days left',
        dayLeft: 'day left',
        donate: 'Donate'
      },
      es: {
        goal: 'Meta',
        raised: 'Recaudado',
        remaining: 'Faltan',
        daysLeft: 'días restantes',
        dayLeft: 'día restante',
        donate: 'Donar'
      },
      ro: {
        goal: 'Obiectiv',
        raised: 'Strâns',
        remaining: 'Rămân',
        daysLeft: 'zile rămase',
        dayLeft: 'zi rămasă',
        donate: 'Donează'
      }
    };
    return labels[language]?.[key] || labels['en'][key];
  };

  if (compact) {
    return (
      <div className="mt-2 bg-white/95 backdrop-blur-sm rounded-lg p-2 shadow-sm border border-gray-200/50">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className={`font-semibold ${getProgressTextColor()}`}>
            {formatCurrency(current)} / {formatCurrency(goal)}
          </span>
          <span className="font-bold text-gray-900">{percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden shadow-inner">
          <div
            className={`h-full ${getProgressColor()} transition-all duration-500 ease-out rounded-full shadow-sm`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        {daysRemaining !== null && daysRemaining > 0 && (
          <div className="text-xs text-gray-700 mt-1.5 font-medium">
            {daysRemaining} {daysRemaining === 1 ? getLabel('dayLeft') : getLabel('daysLeft')}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-lg p-4 mt-3">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-sm text-gray-600 mb-1">{getLabel('raised')}</div>
          <div className={`text-2xl font-bold ${getProgressTextColor()}`}>
            {formatCurrency(current)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600 mb-1">{getLabel('goal')}</div>
          <div className="text-2xl font-bold text-gray-700">
            {formatCurrency(goal)}
          </div>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
          <span>{percentage}% {getLabel('raised').toLowerCase()}</span>
          {remaining > 0 && (
            <span className="font-medium">
              {getLabel('remaining')}: {formatCurrency(remaining)}
            </span>
          )}
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
          <div
            className={`h-full ${getProgressColor()} transition-all duration-500 ease-out rounded-full shadow-sm`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        {daysRemaining !== null && daysRemaining > 0 && (
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-gray-700">{daysRemaining}</span> {daysRemaining === 1 ? getLabel('dayLeft') : getLabel('daysLeft')}
          </div>
        )}
        {donateUrl && (
          <a
            href={donateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${daysRemaining ? 'ml-auto' : ''} inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5`}
            onClick={(e) => e.stopPropagation()}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{donateButtonText ? translateEventContent(donateButtonText, language) : getLabel('donate')}</span>
          </a>
        )}
      </div>
    </div>
  );
};

export default FundraiserProgress;
