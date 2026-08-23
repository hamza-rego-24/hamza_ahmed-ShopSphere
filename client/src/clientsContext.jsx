import { createContext, useContext, useState } from "react";

export const ClientsContext = createContext(null);

export function ClientsProvider({ children }) {
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);

    const addCount = function (num) {
        setCount(num)
    }

    return (
        <ClientsContext.Provider value={{ count, addCount, page, setPage }}>
            {children}
        </ClientsContext.Provider>
    )
}

export function useClients() {
    const context = useContext(ClientsContext);
    if (!context) {
        throw new Error("useClients must be used within an ClientsProvider");
    }
    return context;
}

