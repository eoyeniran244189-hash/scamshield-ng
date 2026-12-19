import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SAMPLE_CATEGORIES, SAMPLE_MESSAGES } from '../data/samples';
import type { SampleMessage } from '../types';

interface SampleLibraryProps {
  activeSampleId: string | null;
  onSelectSample: (sample: SampleMessage) => void;
}

export function SampleLibrary({ activeSampleId, onSelectSample }: SampleLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof SAMPLE_CATEGORIES)[number]>('All');

  const visibleSamples =
    selectedCategory === 'All'
      ? SAMPLE_MESSAGES
      : SAMPLE_MESSAGES.filter((item) => item.category === selectedCategory);

  return (
    <section id="samples" className="scroll-mt-20 border-t border-slate-400/12 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#2dd4bf]">Interactive Demo Scenarios</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Try realistic Nigerian message examples
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-300">
              Select any scenario below to load it into the analyzer and run a live Gemini review. Placeholder domains and numbers are used strictly for safe demonstrations.
            </p>
          </div>

          {/* Interactive filter segmented buttons */}
          <div
            role="group"
            aria-label="Filter sample scenarios"
            className="flex flex-wrap gap-1.5"
          >
            {SAMPLE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] ${
                    active
                      ? 'bg-[#2563eb] text-white'
                      : 'bg-[#0b1526] text-slate-300 border border-slate-400/16 hover:border-slate-400/35 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleSamples.map((sample) => {
            const isSelected = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                className={`group flex h-full flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] ${
                  isSelected
                    ? 'border-[#2dd4bf]/60 bg-[#0f1e36]'
                    : 'border-slate-400/14 bg-[#0b1526] hover:border-slate-400/35 hover:bg-[#0e1b30]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{sample.contextLine}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2dd4bf]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                    {sample.title}
                  </h3>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-400">
                    {sample.message}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-400/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{sample.category}</span>
                  <span className="font-medium text-[#2dd4bf]">Load in analyzer</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
