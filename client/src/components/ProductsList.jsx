import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { replace, useNavigate } from "react-router-dom";
import { useProd } from '../productsContext';
import { useAuth } from '../Auth';
import Spinner from './Spinner';
import api from '../Axios';
import axios from 'axios';
import toast from 'react-hot-toast';

function computeProductsKeys(optionA, optionB, optionC, optionD) {
    // optionA = All Products => API categories should be empty
    if (optionA) return "";
    return `${optionB ? "electronics" : ""},${optionC ? "fashion" : ""},${optionD ? "home" : ""
        }`;
}

async function addToCartApi(items) {
    try {
        const res = await api.post('/addToCart', items, { withCredentials: true });
        return res?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function fetchProducts(categories, searchTerm, sortBy, sortOrder, page) {
    const res = await api.get(`/products`, {
        params: {
            categories,
            searchTerm,
            sortBy,
            sortOrder,
            page,
            limit: 6,
        },
    });
    return [res.data.products, res.data.meta] ?? [[], {}];
}

export default function ProductsList(props) {
    let optionA = props.optionA;
    let optionB = props.optionB;
    let optionC = props.optionC;
    let optionD = props.optionD;
    let searchTerm = props.searchTerm;
    let sortBy = props.sortBy;
    let sortOrder = props.sortOrder;
    const { page, setPage, addCount } = useProd();
    const { user, isLoading: authLoading } = useAuth();
    const { userId } = user;
    const navigate = useNavigate();

    const categoriesKey = computeProductsKeys(optionA, optionB, optionC, optionD);
    const queryClient = useQueryClient();

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["products", categoriesKey, searchTerm, sortBy, sortOrder, page],
        queryFn: () =>
            fetchProducts(categoriesKey, searchTerm, sortBy, sortOrder, page),
        enabled: Boolean(userId) && !authLoading,
        keepPreviousData: true,
    });

    const { mutate: addCart, isPending: addCartPending } = useMutation({
        mutationFn: (items) => addToCartApi(items),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["cart", userId] });
            toast.success(data);
        },
        onError: () => {
            toast.error("Failed to add item. Please try again.");
        }
    });

    const products = data?.[0] ?? [];
    const meta = data?.[1] ?? {};

    useEffect(() => {
        addCount(meta?.totalCount);
    }, [meta])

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
                    Error: {error.response?.data?.message}
                </h1>
            );
        }
    }

    if (products.length === 0 || !data) {
        return (
            <div className="flex justify-center items-center w-full" >
                <h1 className="font-bold text-2xl" >No Products Found</h1>
            </div>
        )
    }

    const handleNext = () => {
        if (meta?.hasNextPage) setPage((p) => p + 1);
    };

    const handlePrev = () => {
        if (meta?.hasPrevPage) setPage((p) => Math.max(1, p - 1));
    };

    const cardClick = function (e) {
        let id = e.currentTarget.id;
        navigate(`/product/${id}`, { replace: true })
    }

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((item, index) => (
                    <div key={index} id={item.id} onClick={(e) => { cardClick(e) }} className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300">
                        <div className="relative h-64 bg-surface-container-low overflow-hidden">
                            <img
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                src={item.image ? `http://localhost:3000/uploads/${item.image.filename}` : "https://placehold.co/400x400/e2e8f0/64748b?text=No+Image"}
                                alt={item.name}
                            />
                        </div>
                        <div className="p-5">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-headline-md text-[18px] font-bold text-on-surface line-clamp-1">{item.name}</h3>
                                <span className="font-headline-md text-[18px] font-bold text-on-surface">${item.price}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center text-primary-fixed-dim">
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        addCart({ productId: item.id, userId, quantity: 1 });
                                    }}
                                    disabled={addCartPending}
                                    className="w-10 h-10 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined">{addCartPending ? 'sync' : 'add_shopping_cart'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-12 flex justify-center gap-5 items-center">
                <button
                    onClick={handlePrev}
                    disabled={!meta?.hasPrevPage}
                    className="px-8 py-3 bg-primary-container text-on-primary-container font-label-sm text-label-sm rounded-lg hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200"
                >
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <span>
                    Page {meta?.currentPage ?? 1} of {meta?.totalPages ?? 1}
                </span>
                <button
                    onClick={handleNext}
                    disabled={!meta?.hasNextPage}
                    className="px-8 py-3 bg-primary-container text-on-primary-container font-label-sm text-label-sm rounded-lg hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200"
                >
                    <span className="material-symbols-outlined">arrow_forward</span>
                </button>
            </div>
        </>
    )
}