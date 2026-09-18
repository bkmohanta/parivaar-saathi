import { useContext } from 'react';
import { AppContext } from '../context/AppContext.jsx';

/**
 * Custom hook to access Parivaar Saathi global context
 */
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default useApp;
