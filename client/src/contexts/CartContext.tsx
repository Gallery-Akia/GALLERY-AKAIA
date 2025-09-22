import { createContext, useContext, useState, ReactNode } from "react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  fabricType?: string;
  fabricColor?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string, fabricType?: string, fabricColor?: string) => void;
  clearCart: () => void;
  itemCount: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (item: CartItem) => {
    setItems(prev => {
      // Create unique key including fabric choices
      const itemKey = `${item.id}-${item.fabricType || 'default'}-${item.fabricColor || 'default'}`;
      
      // Check if exact same item with same fabric choices exists
      const existingItem = prev.find(i => 
        i.id === item.id && 
        i.fabricType === item.fabricType && 
        i.fabricColor === item.fabricColor
      );
      
      if (existingItem) {
        return prev; // Don't add duplicates
      }
      return [...prev, item];
    });
  };

  const removeItem = (itemId: string, fabricType?: string, fabricColor?: string) => {
    setItems(prev => prev.filter(item => 
      !(item.id === itemId && 
        item.fabricType === fabricType && 
        item.fabricColor === fabricColor)
    ));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.length;
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      clearCart,
      itemCount,
      totalPrice
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}