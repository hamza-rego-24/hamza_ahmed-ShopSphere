import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from '../Auth';
import axios from 'axios';
import api from '../Axios';
import Spinner from './Spinner';

async function fetchRelated(category, id) {
    console.log(category, id);
    try {
        let res = await api.get('/related', { params: { category: category, id: id } })
        return res.data.products ?? [];
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function RelatedItems({ category }) {
    const { id } = useParams();
    const { user, loading: authLoading } = useAuth();
    const { userId } = user;
    console.log(category, id, userId, authLoading)
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["related", category, id],
        queryFn: () => fetchRelated(category, id),
        enabled: Boolean(category) && !authLoading && Boolean(userId)

    })

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-center items-center min-h-[408px]">
                <Spinner />
            </div>
        )
    };

    if (isError) {
        if (axios.isAxiosError(error)) {
            return (
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mt-8 text-center">
                    Error: {error.response?.data?.msg || "Something went wrong"}
                </h1>
            );
        }
    }

    if (!data || data.length === 0) {
        return (
            <div className="flex justify-center items-center w-full" >
                <h1 className="font-bold text-2xl" >No Related Products Found</h1>
            </div>
        )
    }

    const cardClick = function (e) {
        let id = e.currentTarget.id;
        navigate(`/product/${id}`, { replace: true })
    }


    console.log(data)
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {data.map((item, index) => {
                return (
                    <div key={index} className="group" onClick={(e) => { cardClick(e) }}>
                        <div className="relative aspect-square bg-surface-container rounded-xl overflow-hidden mb-4 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] transition-transform duration-300 group-hover:-translate-y-1">
                            <img className="w-full h-full object-cover" alt={item.name} src={item.image ? `http://localhost:3000/uploads/${item.image.filename}` : "https://placehold.co/400x400/e2e8f0/64748b?text=No+Image"} />
                            <button className="absolute bottom-4 right-4 bg-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center">
                                <span className="material-symbols-outlined text-on-surface">shopping_cart</span>
                            </button>
                        </div>
                        <h3 className="font-bold text-on-surface">{item.name}</h3>
                        <p className="text-secondary font-label-sm text-label-sm mb-1">{item.subtitle}</p>
                        <p className="text-primary font-bold">${item.price}</p>
                    </div>
                )
            })}
        </div>
    )
}