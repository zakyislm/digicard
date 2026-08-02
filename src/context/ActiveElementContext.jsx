'use client';
import { createContext, useContext, useState } from 'react';

const ActiveElementContext = createContext({
  activeElement: null,
  setActiveElement: () => {},
});

export const ActiveElementProvider = ({ children }) => {
  const [activeElement, setActiveElement] = useState(null);
  
  return (
    <ActiveElementContext.Provider value={{ activeElement, setActiveElement }}>
      {children}
    </ActiveElementContext.Provider>
  );
};

export const useActiveElement = () => useContext(ActiveElementContext);
