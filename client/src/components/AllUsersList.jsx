import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../Auth';
import Spinner from './Spinner';
import api from '../Axios';
import axios from 'axios';
import { useClients } from "../clientsContext";

async function fetchClients(page, limit) {
    const res = await api.get(`/clients-all`, {
        params: {
            page,
            limit,
        },
    }, { withCredentials: true });
    return [res.data.users, res.data.meta] ?? [[], {}];
}

async function onDeleteItem({ clientId }) {
    try {
        const response = await api.delete(`/clients-delete/${clientId}`, { withCredentials: true })
        return response?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function AllUsersList() {
    const { page, setPage, addCount } = useClients();
    const limit = 6;
    const { user, isLoading: authLoading } = useAuth();
    const { userId } = user;
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["clients", page],
        queryFn: () =>
            fetchClients(page, limit),
        enabled: Boolean(userId) && !authLoading,
        keepPreviousData: true,
    });


    const { mutate: deleteItem } = useMutation({
        mutationFn: (items) => onDeleteItem(items),
        onMutate: async ({ clientId }) => {
            await queryClient.cancelQueries(["clients", page]);
            const previousClients = queryClient.getQueryData(["clients", page]);

            queryClient.setQueryData(["clients", page], old =>
                old.filter(item => item.id !== clientId)
            );

            return { previousClients };
        },

        onError: (err, variables, context) => {
            queryClient.setQueryData(["clients", page], context.previousClients);
            console.log("Failed to delete item.");
        },

        onSettled: (data) => {
            queryClient.invalidateQueries(["clients", page]);
        },

        onSucces: (data) => {
            console.log(data);
        }
    })

    const clients = data?.[0] ?? [];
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

    if (!clients || clients.length === 0) {
        return (
            <div className="flex justify-center items-center w-full" >
                <h1 className="font-bold text-2xl" >No Users Found</h1>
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
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-surface-container-low border-b border-outline-variant/20">
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider">Client</th>
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider">Join Date</th>
                            <th className="py-4 px-6 text-label-sm font-label-sm text-secondary uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                        {clients.map((item, index) => {
                            const initials = item.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
                            return (
                                <tr key={index} className="hover:bg-surface-container-low/50 transition-standard group">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-tertiary-fixed font-bold text-xs">{initials}</div>
                                            <div>
                                                <span className="font-body-md text-on-surface font-semibold capitalize">{item.name}</span>
                                                <div className="text-secondary text-label-sm">{item.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 font-body-md text-secondary">{item.createdAt}</td>
                                    <td className="py-4 px-6 text-right">
                                        <button
                                            onClick={() => { deleteItem({ clientId: item.id }) }}
                                            className="text-error hover:text-error/80 font-label-sm transition-colors"
                                        >
                                            Delete User
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
            <div className="bg-surface-container-low px-6 py-4 flex items-center justify-between">
                <p className="text-label-sm font-label-sm text-secondary">Showing 1 to {limit} of {meta.totalCount} clients</p>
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

