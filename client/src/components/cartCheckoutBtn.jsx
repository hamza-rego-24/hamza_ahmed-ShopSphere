import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from '../Axios';
import { useAuth } from "../Auth";

async function createOrder({ totalCost }) {
    try {
        console.log(totalCost);
        const credentials = { totalCost };
        const response = await api.post('/cart-checkout', credentials, { withCredentials: true })
        return response?.data
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function CheckoutButton({ totalCost }) {
    const { user } = useAuth();
    const userId = user?.userId;
    const queryClient = useQueryClient();

    const { mutate: checkout, isPending } = useMutation({
        mutationFn: ({ totalCost }) => createOrder({ totalCost }),

        onMutate: async ({ totalCost }) => {
            await queryClient.cancelQueries({ queryKey: ["cart", userId] });
            const previousCart = queryClient.getQueryData(["cart", userId]);
            queryClient.setQueryData(["cart", userId], []);
            return { previousCart };
        },

        onError: (error, variables, context) => {
            if (context?.previousCart) {
                queryClient.setQueryData(["cart", userId], context.previousCart);
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["cart", userId] });
        },
    });


    return (
        <button onClick={() => checkout({ totalCost })} disabled={isPending} className="w-full bg-primary-container text-on-primary-fixed font-label-sm text-label-sm py-4 rounded-lg hover:-translate-y-1 transition-transform duration-200 shadow-md flex justify-center items-center gap-2">
            {isPending ? "Processing..." : "Proceed to Checkout"}
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
        </button>
    );
}