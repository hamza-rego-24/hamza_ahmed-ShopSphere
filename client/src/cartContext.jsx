import { createContext, useContext, useState, useEffect } from "react";
import api from './Axios.jsx';


export const CartContext = createContext(null);


export function CartProvider({ children }) {
    const [subTotalCost, setSubTotalCost] = useState(0);


    return (
        <CartContext.Provider value={{ subTotalCost, setSubTotalCost }}>
            {children}
        </CartContext.Provider>
    )
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within an CartProvider");
    }
    return context;
}