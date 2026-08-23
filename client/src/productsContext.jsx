import { createContext, useContext, useState, useEffect } from "react";
import api from './Axios.jsx';


export const ProdContext = createContext(null);


export function ProdProvider({ children }) {
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);

    const addCount = function(num){
        setCount(num)
    }


    return (
        <ProdContext.Provider value={{ count, addCount, page, setPage }}>
            {children}
        </ProdContext.Provider>
    )
}

export function useProd() {
    const context = useContext(ProdContext);
    if (!context) {
        throw new Error("useProd must be used within an ProdProvider");
    }
    return context;
}