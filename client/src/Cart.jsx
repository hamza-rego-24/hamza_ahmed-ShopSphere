import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import api from "./Axios"
import Spinner from "./components/Spinner";
import { useAuth } from "./Auth";
import axios from "axios"
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import toast from 'react-hot-toast';
import { useCart } from "./cartContext";
import CheckoutButton from "./components/cartCheckoutBtn";

async function fetchCart() {
    try {
        const response = await api.get('/cart', { withCredentials: true })
        return response.data.products ?? [];
    } catch (err) {
        // Let React Query handle the error consistently
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function incrementQuantity({ cartItemId }) {
    try {
        const credentials = { cartItemId: cartItemId };
        console.log(`credentials: ${credentials.cartItemId}`)
        const response = await api.patch('/cart-add-quantity', credentials, { withCredentials: true })
        return response?.data?.msg;
    } catch (err) {
        // Let React Query handle the error consistently
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function decrementQuantity({ cartItemId }) {
    try {
        const credentials = { cartItemId: cartItemId };
        console.log(`credentials: ${credentials.cartItemId}`)
        const response = await api.patch('/cart-sub-quantity', credentials, { withCredentials: true })
        return response?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function onDeleteItem({ cartItemId }) {
    try {
        const credentials = { cartItemId: cartItemId };
        console.log(`credentials: ${credentials.cartItemId}`)
        const response = await api.delete(`/delete-cartItem/${cartItemId}`, credentials, { withCredentials: true })
        return response?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}


function ShoppingCart() {
    const { setSubTotalCost } = useCart();
    const queryClient = useQueryClient();
    const { user, loading: authLoading } = useAuth();
    const { userId } = user;
    const { isLoading, isError, data, error } = useQuery({
        queryKey: ["cart", userId],
        queryFn: () => fetchCart(),
        enabled: !!userId && !authLoading,
    })


    const { mutate: addQuantity } = useMutation({
        mutationFn: (items) => incrementQuantity(items),
        onMutate: async ({ cartItemId, quantity }) => {
            console.log(cartItemId);
            await queryClient.cancelQueries(["cart", userId]);
            console.log(quantity);
            const previousCart = queryClient.getQueryData(["cart", userId]);

            queryClient.setQueryData(["cart", userId], old =>
                old.map(item =>
                    item.id === cartItemId ? { ...item, quantity: parseInt(quantity) + 1 } : item
                )
            );

            return { previousCart };
        },

        onError: (err, variables, context) => {
            queryClient.setQueryData(["cart", userId], context.previousCart);
            console.log("Failed to update quantity.");
        },

        onSettled: () => {
            queryClient.invalidateQueries(["cart", userId]);
        },
    })

    const { mutate: subtractQuantity } = useMutation({
        mutationFn: (items) => decrementQuantity(items),
        onMutate: async ({ cartItemId, quantity }) => {
            console.log(cartItemId);
            await queryClient.cancelQueries(["cart", userId]);
            console.log(quantity);
            const previousCart = queryClient.getQueryData(["cart", userId]);

            queryClient.setQueryData(["cart", userId], old =>
                old.map(item =>
                    item.id === cartItemId ? { ...item, quantity: parseInt(quantity) - 1 } : item
                )
            );

            return { previousCart };
        },

        onError: (err, variables, context) => {
            queryClient.setQueryData(["cart", userId], context.previousCart);
            console.log("Failed to update quantity.");
        },

        onSettled: () => {
            queryClient.invalidateQueries(["cart", userId]);
        },
    })

    const { mutate: deleteItem } = useMutation({
        mutationFn: (items) => onDeleteItem(items),
        onMutate: async ({ cartItemId }) => {
            console.log(cartItemId);
            await queryClient.cancelQueries(["cart", userId]);
            const previousCart = queryClient.getQueryData(["cart", userId]);

            queryClient.setQueryData(["cart", userId], old =>
                old.filter(item => item.id !== cartItemId)
            );

            return { previousCart };
        },

        onError: (err, variables, context) => {
            queryClient.setQueryData(["cart", userId], context.previousCart);
            console.log("Failed to delete item.");
        },

        onSettled: (data) => {
            queryClient.invalidateQueries(["cart", userId]);
        },

        onSucces: (data) => {
            console.log(data);
        }
    })

    useEffect(() => {

        if(data && data.length > 0) {
            let totalPrice = 0;
            data.map((item, index) => {
                let quantity = item.quantity;
                let price = item.price;
                quantity = parseInt(quantity);
                price = parseFloat(price);
                let total = quantity * price;
                totalPrice = totalPrice + total;
            })
            setSubTotalCost(totalPrice);
        }else{
            setSubTotalCost(0);
        }

    }, [data]);

    if (isLoading) {
        return <Spinner />
    }
    if (isError) {
        if (axios.isAxiosError(error)) {
            return (
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mt-8 text-center">
                    Error: {error.response?.data?.message}
                </h1>
            )
        }
    }

    if (!data || data.length === 0) {
        return (
            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mt-8 text-center">
                Your cart is empty.
            </h1>
        )
    }


    return (
        <>
            {data.map((item, index) => {
                console.log(item.id)
                return (
                    <div id={item.id} key={index} className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 transition-transform duration-300 flex flex-col sm:flex-row gap-6 items-center sm:items-start border border-surface-container-high">
                        <div className="w-32 h-32 rounded-lg overflow-hidden shrink-0 bg-surface-container flex items-center justify-center">
                            <img className="w-full h-full object-cover" alt={item.name} src={item.image ? `http://localhost:3000/uploads/${item.image.filename}` : "https://placehold.co/150x150/e2e8f0/64748b?text=No+Image"} />
                        </div>
                        <div className="flex-grow flex flex-col h-full justify-between w-full">
                            <div className="flex justify-between items-start mb-4 sm:mb-0">
                                <div>
                                    <h3 className="font-headline-md text-headline-md text-on-surface">
                                        {item.name}
                                    </h3>
                                </div>
                                <span className="font-headline-md text-headline-md text-on-surface font-bold">${item.price}</span>
                            </div>
                            <div className="flex justify-between items-end mt-auto">
                                <div className="flex items-center gap-3 border border-outline-variant rounded-full px-3 py-1 bg-surface">
                                    <button onClick={() => { subtractQuantity({ cartItemId: item.id, quantity: item.quantity }) }} className="text-on-surface-variant hover:text-primary transition-colors material-symbols-outlined p-1 text-sm">remove</button>
                                    <span className="font-label-sm text-label-sm w-4 text-center">{item.quantity}</span>
                                    <button onClick={() => { addQuantity({ cartItemId: item.id, quantity: item.quantity }) }} className="text-on-surface-variant hover:text-primary transition-colors material-symbols-outlined p-1 text-sm">add</button>
                                </div>
                                <button onClick={() => { deleteItem({ cartItemId: item.id }) }} className="text-error hover:text-on-error-container transition-colors flex items-center gap-1 font-label-sm text-label-sm underline underline-offset-2">
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                )
            })}
        </>
    )
}

export default function Cart() {
    const { subTotalCost } = useCart();
    const totalCost = parseFloat(subTotalCost) / 10 + parseFloat(subTotalCost) + 25;

    return (
        <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-8">Your Cart</h1>
                <div className="flex flex-col lg:flex-row gap-gutter">
                    <div className="w-full lg:w-2/3 flex flex-col gap-6 overflow-y-auto">
                        < ShoppingCart />
                    </div>
                    <div className="w-full lg:w-1/3">
                        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-surface-container-high sticky top-28">
                            <h2 className="font-headline-md text-headline-md text-on-surface mb-6 border-b border-surface-variant pb-4">Order Summary</h2>
                            <div className="flex flex-col gap-4 mb-6">
                                <div className="flex justify-between text-on-surface-variant">
                                    <span>Subtotal</span>
                                    <span className="text-on-surface font-semibold">${subTotalCost}</span>
                                </div>
                                <div className="flex justify-between text-on-surface-variant">
                                    <span>Shipping</span>
                                    <span className="text-on-surface font-semibold">$25.00</span>
                                </div>
                                <div className="flex justify-between text-on-surface-variant">
                                    <span>Tax</span>
                                    <span className="text-on-surface font-semibold">${parseFloat(subTotalCost) / 10}</span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center border-t border-surface-variant pt-4 mb-8">
                                <span className="font-headline-md text-headline-md text-on-surface">Total</span>
                                <span className="font-display-lg text-[32px] font-bold text-on-surface">${totalCost}</span>
                            </div>
                            <CheckoutButton totalCost={totalCost}/>
                            <div className="mt-4 text-center text-sm text-on-surface-variant flex items-center justify-center gap-1">
                                <span className="material-symbols-outlined text-sm">lock</span> Secure Checkout
                            </div>
                        </div>
                    </div>
                </div>
            </main >
            <Footer />
        </div >
    )
}