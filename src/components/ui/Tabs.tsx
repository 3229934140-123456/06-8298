import { useState, ReactNode, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface TabsContextType {
  activeValue: string;
  setActiveValue: (value: string) => void;
}

const TabsContext = createContext<TabsContextType | null>(null);

const useTabsContext = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within a Tabs provider');
  }
  return context;
};

interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: ReactNode;
}

export const Tabs = ({
  defaultValue,
  value,
  onValueChange,
  className,
  children,
}: TabsProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  const activeValue = value ?? internalValue;

  const setActiveValue = (newValue: string) => {
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ activeValue, setActiveValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

interface TabsListProps {
  className?: string;
  children: ReactNode;
}

export const TabsList = ({ className, children }: TabsListProps) => {
  return (
    <div className={cn(
      'flex border-b border-gray-200 mb-6 overflow-x-auto no-scrollbar',
      className
    )}>
      {children}
    </div>
  );
};

interface TabsTriggerProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export const TabsTrigger = ({ value, className, children }: TabsTriggerProps) => {
  const { activeValue, setActiveValue } = useTabsContext();
  const isActive = activeValue === value;

  return (
    <button
      onClick={() => setActiveValue(value)}
      className={cn(
        'flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-px whitespace-nowrap',
        isActive
          ? 'text-primary-800 border-primary-800'
          : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300',
        className
      )}
    >
      {children}
    </button>
  );
};

interface TabsContentProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export const TabsContent = ({ value, className, children }: TabsContentProps) => {
  const { activeValue } = useTabsContext();
  const isActive = activeValue === value;

  if (!isActive) return null;

  return (
    <div className={cn('animate-fade-in', className)}>
      {children}
    </div>
  );
};
