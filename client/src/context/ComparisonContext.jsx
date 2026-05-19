import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const ComparisonContext = createContext(null);

export function ComparisonProvider({ children }) {
  const [compareList, setCompareList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('compareList') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('compareList', JSON.stringify(compareList));
  }, [compareList]);

  const addToCompare = (property) => {
    if (compareList.find(p => p._id === property._id)) {
      toast('Already in comparison list');
      return;
    }
    if (compareList.length >= 4) {
      setCompareList(prev => [...prev.slice(1), property]);
      toast('Replaced oldest property in comparison');
      return;
    }
    setCompareList(prev => [...prev, property]);
    toast.success('Added to comparison');
  };

  const removeFromCompare = (id) => {
    setCompareList(prev => prev.filter(p => p._id !== id));
  };

  const clearCompare = () => setCompareList([]);

  const isInCompare = (id) => compareList.some(p => p._id === id);

  return (
    <ComparisonContext.Provider value={{ compareList, addToCompare, removeFromCompare, clearCompare, isInCompare }}>
      {children}
    </ComparisonContext.Provider>
  );
}

export const useComparison = () => {
  const ctx = useContext(ComparisonContext);
  if (!ctx) throw new Error('useComparison must be used within ComparisonProvider');
  return ctx;
};
