import React, { createContext, useState } from 'react';

export const SearchContext = createContext({
    searchResults: { query: '', results: [] },
    setSearchResults: () => {}
  });

export const SearchProvider = ({ children }) => {
  const [searchResults, setSearchResults] = useState([]);

  return (
    <SearchContext.Provider value={{ searchResults, setSearchResults }}>
      {children}
    </SearchContext.Provider>
  );
};