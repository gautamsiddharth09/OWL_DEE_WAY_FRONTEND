import { createContext, useContext, useState } from 'react';

const WhatsAppChatContext = createContext(null);

export const WhatsAppChatProvider = ({ children }) => {
  const [currentProduct, setCurrentProduct] = useState(null);

  return (
    <WhatsAppChatContext.Provider value={{ currentProduct, setCurrentProduct }}>
      {children}
    </WhatsAppChatContext.Provider>
  );
};

export const useWhatsAppChat = () => {
  const context = useContext(WhatsAppChatContext);
  if (!context) {
    throw new Error('useWhatsAppChat must be used within a WhatsAppChatProvider');
  }
  return context;
};
