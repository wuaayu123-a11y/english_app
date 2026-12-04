import React from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GrammarAnnotation } from '../types';

interface InteractiveTextProps {
  sentence: string;
  highlights?: string[];
  grammarPreset?: GrammarAnnotation;
  showGrammarBtn?: boolean;
  className?: string;
}

export const InteractiveText: React.FC<InteractiveTextProps> = ({
  sentence,
  highlights = [],
  grammarPreset,
  showGrammarBtn = true,
  className = '',
}) => {
  const { openWordDrawer, openGrammarDrawer } = useApp();

  const tokens = sentence.split(/(\s+)/);
  const highlightLower = highlights.map((h) => h.toLowerCase());

  return (
    <div className={`flex items-start justify-between gap-2 ${className}`}>
      <p className="leading-relaxed text-slate-800 dark:text-slate-100 flex-1">
        {tokens.map((token, idx) => {
          if (/^\s+$/.test(token)) return <span key={idx}>{token}</span>;
          const clean = token.replace(/[^a-zA-Z'-]/g, '');
          if (!clean) return <span key={idx}>{token}</span>;

          const isHighlighted = highlightLower.some(
            (h) => clean.toLowerCase() === h || h.includes(clean.toLowerCase())
          );

          return (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openWordDrawer(clean, sentence);
              }}
              className={`inline-block rounded-md px-0.5 transition-colors hover:bg-duo-blue/20 hover:text-duo-blue cursor-pointer ${
                isHighlighted
                  ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-bold underline decoration-duo-orange decoration-2 underline-offset-2'
                  : ''
              }`}
            >
              {token}
            </button>
          );
        })}
      </p>

      {showGrammarBtn && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openGrammarDrawer(sentence, grammarPreset);
          }}
          title="查看句子语法精析"
          className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors"
        >
          <span>语法</span>
          <Search className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};
