import { createContext, useContext } from "react";

const PublicSitePreviewContext = createContext(null);

export function PublicSitePreviewProvider({ value, children }) {
  return (
    <PublicSitePreviewContext.Provider value={value}>
      {children}
    </PublicSitePreviewContext.Provider>
  );
}

export function usePublicSitePreview() {
  return useContext(PublicSitePreviewContext);
}
