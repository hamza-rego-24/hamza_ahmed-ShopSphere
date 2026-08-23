import { createContext, useContext, useState, useEffect } from "react";
import api from './Axios.jsx';


export const OrdersContext = createContext(null);


export function OrdersProvider({ children }) {
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);

    const addCount = function (num) {
        setCount(num)
    }


    return (
        <OrdersContext.Provider value={{ count, addCount, page, setPage }}>
            {children}
        </OrdersContext.Provider>
    )
}

export function useOrders() {
    const context = useContext(OrdersContext);
    if (!context) {
        throw new Error("useOrders must be used within an OrdersProvider");
    }
    return context;
}