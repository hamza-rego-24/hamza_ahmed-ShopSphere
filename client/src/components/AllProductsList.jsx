import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { replace, useNavigate } from "react-router-dom";
import { useAuth } from '../Auth';
import Spinner from './Spinner';
import api from '../Axios';
import axios from 'axios';
import { useProd } from "../productsContext";

async function fetchProducts(page, limit) {
    const res = await api.get(`/products`, {
        params: {
            categories: '',
            searchTerm: '',
            sortOrder: 'asc',
            sortBy: 'name',
            page,
            limit,
        },
    }, { withCredentials: true });
    return [res.data.products, res.data.meta] ?? [[], {}];
}

async function onDeleteItem({ productItemId }) {
    try {
        const response = await api.delete(`/products-delete/${productItemId}`, { withCredentials: true })
        return response?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function AllProductsList() {
    const queryClient = useQueryClient();
    const { page, setPage, addCount } = useProd();
    const limit = 6;
    const { user, isLoading: authLoading } = useAuth();
    const { userId } = user;
    const navigate = useNavigate();

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["products", page],
        queryFn: () =>
            fetchProducts(page, limit),
        enabled: Boolean(userId) && !authLoading,
        keepPreviousData: true,
    });

    const { mutate: deleteItem } = useMutation({
        mutationFn: (items) => onDeleteItem(items),
        onMutate: async ({ productItemId }) => {
            await queryClient.cancelQueries(["products", page]);
            const previousProducts = queryClient.getQueryData(["products", page]);

            queryClient.setQueryData(["products", page], old =>
                old.filter(item => item.id !== productItemId)
            );

            return { previousProducts };
        },

        onError: (err, variables, context) => {
            queryClient.setQueryData(["products", page], context.previousProducts);
            console.log("Failed to delete item.");
        },

        onSettled: (data) => {
            queryClient.invalidateQueries(["products", page]);
            queryClient.invalidateQueries(["categories"]);
            queryClient.invalidateQueries(["productsNum"]);
        },

        onSucces: (data) => {
            console.log(data);
        }
    })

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

    if (!products || products.length === 0) {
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

    return (
        <>
            <div className="bg-white rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] overflow-hidden border border-outline-variant/10">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant/20">
                        <tr>
                            <th className="px-6 py-4 font-label-sm text-label-sm text-on-secondary-container uppercase tracking-widest">Product</th>
                            <th className="px-6 py-4 font-label-sm text-label-sm text-on-secondary-container uppercase tracking-widest">Category</th>
                            <th className="px-6 py-4 font-label-sm text-label-sm text-on-secondary-container uppercase tracking-widest text-right">Price</th>
                            <th className="px-6 py-4 font-label-sm text-label-sm text-on-secondary-container uppercase tracking-widest text-center">Stock</th>
                            <th className="px-6 py-4 font-label-sm text-label-sm text-on-secondary-container uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                        {/* <!-- Row 1 --> */}
                        {products.map((item, index) => {
                            return (
                                <tr key={index} className="product-row hover:bg-surface-container-lowest transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded bg-surface-container-highest flex-shrink-0 overflow-hidden">
                                                <img className="w-full h-full object-cover" src={item.image ? `http://localhost:3000/uploads/${item.image.filename}` : "https://placehold.co/100x100/e2e8f0/64748b?text=N"} alt={item.name} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-body-md text-body-md font-bold text-on-surface">{item.name}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-on-surface font-body-md text-body-md">{item.category}</td>
                                    <td className="px-6 py-4 text-right font-body-md text-body-md font-bold">${item.price}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-surface-container rounded-full text-xs font-semibold">{item.stock} units</span>
                                    </td>
                                    <td className="py-4 px-6 text-right"><button onClick={() => { deleteItem({ productItemId: item.id }) }} className="text-error hover:text-error/80 font-label-sm transition-colors">Delete Product</button></td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
            <div className="bg-surface-container-low px-6 py-4 flex items-center justify-between">
                <p className="text-label-sm font-label-sm text-secondary">Showing 1 to {limit} of {meta.totalCount} products</p>
                <div className="flex justify-center gap-2 items-center">
                    <button
                        onClick={handlePrev}
                        disabled={!meta?.hasPrevPage}
                        className={(!meta?.hasPrevPage ? 'opacity-60 ' : ' ') + "px-3 py-3 bg-primary-container text-on-primary-container font-label-sm text-label-sm rounded-lg " + (!meta?.hasPrevPage ? "" : "hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer")}
                    >
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <span className="h-full px-4 py-3 bg-primary-container text-on-primary-container font-label-sm text-label-sm rounded-lg">{meta?.currentPage ?? 1}</span>
                    <button
                        onClick={handleNext}
                        disabled={!meta?.hasNextPage}
                        className={(!meta?.hasNextPage ? 'opacity-60 ' : ' ') + "px-3 py-3 bg-primary-container text-on-primary-container font-label-sm text-label-sm rounded-lg " + (!meta?.hasNextPage ? "" : "hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer")}
                    >
                        <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                </div>
            </div>
        </>
    )
}