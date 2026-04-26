import React from 'react';
import { ArrowDown, ArrowUp, Check } from 'lucide-react';

export interface SortSelectItem {
  id: string;
  name: string;
  description?: string;
  category?: string;
}

interface SortSelectProps {
  items: SortSelectItem[];
  selected: string[];
  onSelectionChange: (selected: string[]) => void;
  maxSelect: number;
  groupByCategory?: boolean;
  disabled?: boolean;
}

const ORDER_MARKS = ['①', '②', '③', '④', '⑤'];

export const SortSelect: React.FC<SortSelectProps> = ({
  items,
  selected,
  onSelectionChange,
  maxSelect,
  groupByCategory = false,
  disabled = false,
}) => {
  const selectedSet = new Set(selected);
  const isAtLimit = selected.length >= maxSelect;
  const groups = groupByCategory ? groupItemsByCategory(items) : [{ category: '', items }];

  const toggleItem = (itemId: string) => {
    if (disabled) return;

    if (selectedSet.has(itemId)) {
      onSelectionChange(selected.filter((id) => id !== itemId));
      return;
    }

    if (isAtLimit) return;
    onSelectionChange([...selected, itemId]);
  };

  const moveItem = (itemId: string, direction: 'up' | 'down') => {
    if (disabled) return;

    const currentIndex = selected.indexOf(itemId);
    const nextIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex === -1 || nextIndex < 0 || nextIndex >= selected.length) return;

    const nextSelected = [...selected];
    [nextSelected[currentIndex], nextSelected[nextIndex]] = [
      nextSelected[nextIndex],
      nextSelected[currentIndex],
    ];
    onSelectionChange(nextSelected);
  };

  return (
    <div className="space-y-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-white/10 p-4">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 dark:border-white/5 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">选择并排序</h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            已选择 {selected.length} / {maxSelect}，点击卡片选择，再用箭头调整优先级
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
          Top {maxSelect}
        </span>
      </div>

      <div className="space-y-5">
        {groups.map((group) => (
          <section key={group.category || 'all'} className="space-y-3 animate-fade-in">
            {groupByCategory && (
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-zinc-100 dark:bg-white/5" />
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[10px] font-medium text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
                  {group.category}
                </span>
                <div className="h-px flex-1 bg-zinc-100 dark:bg-white/5" />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {group.items.map((item) => {
                const selectedIndex = selected.indexOf(item.id);
                const isSelected = selectedIndex !== -1;
                const isLocked = disabled || (!isSelected && isAtLimit);
                const orderMark = ORDER_MARKS[selectedIndex] || `${selectedIndex + 1}`;

                return (
                  <div
                    key={item.id}
                    className={`relative rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 shadow-sm shadow-blue-500/10 dark:border-purple-400 dark:bg-blue-500/10 dark:shadow-purple-500/10'
                        : isLocked
                          ? 'border-zinc-200 bg-zinc-50 opacity-45 dark:border-white/10 dark:bg-white/5'
                          : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:bg-white/5'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, 'up')}
                          disabled={disabled || selectedIndex === 0}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-zinc-500 shadow-sm ring-1 ring-zinc-200 transition-all duration-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-white/10 dark:hover:text-blue-300"
                          aria-label={`上移 ${item.name}`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, 'down')}
                          disabled={disabled || selectedIndex === selected.length - 1}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-zinc-500 shadow-sm ring-1 ring-zinc-200 transition-all duration-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-white/10 dark:hover:text-blue-300"
                          aria-label={`下移 ${item.name}`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      disabled={isLocked}
                      className={`flex h-full min-h-[112px] w-full gap-3 p-4 text-left transition-all duration-200 ${
                        isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all duration-200 ${
                          isSelected
                            ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/20'
                            : 'bg-zinc-100 text-zinc-400 dark:bg-white/10 dark:text-zinc-500'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected ? orderMark : <Check className="h-4 w-4 opacity-30" />}
                      </span>

                      <span className="min-w-0 flex-1 pr-14">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {item.name}
                          </span>
                          {!groupByCategory && item.category && (
                            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
                              {item.category}
                            </span>
                          )}
                        </span>
                        {item.description && (
                          <span className="mt-2 block text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                            {item.description}
                          </span>
                        )}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

const groupItemsByCategory = (items: SortSelectItem[]) => {
  const grouped = items.reduce<Record<string, SortSelectItem[]>>((acc, item) => {
    const category = item.category || '未分类';
    acc[category] = [...(acc[category] || []), item];
    return acc;
  }, {});

  return Object.entries(grouped).map(([category, groupItems]) => ({
    category,
    items: groupItems,
  }));
};

export default SortSelect;
