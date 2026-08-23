import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { replace, useNavigate } from "react-router-dom";
import { useAuth } from '../Auth';
import Spinner from './Spinner';
import api from '../Axios';
import axios from 'axios';
import { useOrders } from "../ordersContext";

async function fetchOrders(page, limit) {
    const res = await api.get(`/orders-all`, {
        params: {
            page,
            limit,
        },
    }, { withCredentials: true });
    return [res.data.orders, res.data.meta] ?? [[], {}];
}

async function onDeleteItem({ orderItemId }) {
    try {
        const response = await api.delete(`/orders-delete/${orderItemId}`, { withCredentials: true })
        return response?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function AllOrdersList() {
    const { page, setPage, addCount } = useOrders();
    const limit = 6;
    const { user, isLoading: authLoading } = useAuth();
    const { userId } = user;
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["orders", page],
        queryFn: () =>
            fetchOrders(page, limit),
        enabled: Boolean(userId) && !authLoading,
        keepPreviousData: true,
    });


    const { mutate: deleteItem } = useMutation({
        mutationFn: (items) => onDeleteItem(items),
        onMutate: async ({ orderItemId }) => {
            await queryClient.cancelQueries(["orders", page]);
            const previousOrders = queryClient.getQueryData(["orders", page]);

            queryClient.setQueryData(["orders", page], old =>
                old.filter(item => item.id !== orderItemId)
            );

            return { previousOrders };
        },

        onError: (err, variables, context) => {
            queryClient.setQueryData(["orders", page], context.previousOrders);
            console.log("Failed to delete item.");
        },

        onSettled: (data) => {
            queryClient.invalidateQueries(["orders", page]);
        },

        onSucces: (data) => {
            console.log(data);
        }
    })

    const orders = data?.[0] ?? [];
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

    if (!orders || orders.length === 0) {
        return (
            <div className="flex justify-center items-center w-full" >
                <h1 className="font-bold text-2xl" >No Orders Found</h1>
            </div>
        )
    }

    const handleNext = () => {
        if (meta?.hasNextPage) setPage((p) => p + 1);
    };

    const handlePrev = () => {
        if (meta?.hasPrevPage) setPage((p) => Math.max(1, p - 1));
    };

    const cardClick = function (id) {
        navigate(`/order/${id}`, { replace: true })
    }

    return (
        <>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-surface-container-low border-b border-outline-variant/20">
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider">Order ID</th>
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider">Customer</th>
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider">Date</th>
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider text-right">Total</th><th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                        {/* <!-- Row 1 --> */}
                        {orders.map((item, index) => {
                            return (
                                <tr key={index} className="hover:bg-surface-container-low/50 transition-standard group">
                                    <td className="py-4 px-6 font-body-md text-on-surface font-semibold">#LM-{item.id}</td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-tertiary-fixed font-bold text-xs capitalize">{[...(item.userName)][0]}</div>
                                            <span className="font-body-md text-on-surface capitalize">{item.userName}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 font-body-md text-secondary">{item.date}</td>
                                    <td className="py-4 px-6 font-body-md text-on-surface font-bold text-right">${item.total}</td>
                                    <td className="py-4 px-6 text-right"><button onClick={() => { deleteItem({ orderItemId: item.id }) }} className="text-error hover:text-error/80 font-label-sm transition-colors">Cancel Order</button></td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
            <div className="bg-surface-container-low px-6 py-4 flex items-center justify-between">
                <p className="text-label-sm font-label-sm text-secondary">Showing 1 to {limit} of {meta.totalCount} orders</p>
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
