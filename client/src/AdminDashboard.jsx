import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './Auth';
import Spinner from './components/Spinner';
import api from './Axios'
import axios from 'axios'
import Categories from './components/Categories';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';

async function fetchProductsNum() {
    try {
        let res = await api.get('/products-num', { withCredentials: true })
        return res.data.count || 0;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function fetchOrdersNum() {
    try {
        let res = await api.get('/orders-num', { withCredentials: true })
        return res.data.count || 0;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function fetchClientsNum() {
    try {
        let res = await api.get('/clients-num', { withCredentials: true })
        return res.data.count || 0;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

function ProductsNum() {
    const { user, loading: authLoading } = useAuth();
    const userId = user?.userId;
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["productsNum"],
        queryFn: () => fetchProductsNum(),
        enabled: userId && !authLoading
    })
    if (isLoading) {
        return (<Spinner />)
    }

    if (isError) {
        if (axios.isAxiosError(error)) {
            console.log(`Error: ${error.response?.data?.msg}`);
        }
        console.log(error)
    }

    return (
        <p className="text-3xl font-extrabold text-on-surface">
            {data}
        </p>
    )

}

function OrdersNum() {
    const { user, loading: authLoading } = useAuth();
    const userId = user?.userId;
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["ordersNum"],
        queryFn: () => fetchOrdersNum(),
        enabled: userId && !authLoading
    })
    if (isLoading) {
        return (<Spinner />)
    }

    if (isError) {
        if (axios.isAxiosError(error)) {
            return `Error: ${error.response?.data?.msg}`;
        }
    }
    return (
        <p className="text-3xl font-extrabold text-on-surface">
            {data}
        </p>
    )
}

function ClientsNum() {
    const { user, loading: authLoading } = useAuth();
    const userId = user?.userId;
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["clientsNum"],
        queryFn: () => fetchClientsNum(),
        enabled: userId && !authLoading
    })
    if (isLoading) {
        return (<Spinner />)
    }

    if (isError) {
        if (axios.isAxiosError(error)) {
            return `Error: ${error.response?.data?.msg}`;
        }
    }
    return (
        <p className="text-3xl font-extrabold text-on-surface">
            {data}
        </p>
    )
}



export default function AdminDashboard() {
    const navigate = useNavigate();

    function searchRedirect(e) {
        e.preventDefault();
        navigate("/search");
    }

    return (
        <div className="bg-surface text-on-surface">
            <div className="flex min-h-screen">
                <Sidebar activePage="dashboard" />
                <main className="flex-1 flex flex-col min-w-0">
                    <header className="h-20 bg-surface flex items-center justify-between px-margin-desktop sticky top-0 z-30 custom-shadow-sm border-b border-surface-container-highest">
                        <div className="flex items-center flex-1 max-w-xl"></div>
                        <div className="flex items-center gap-6 ml-gutter">
                            <button className="relative p-2 text-secondary hover:text-primary transition-colors">
                                <span className="material-symbols-outlined" data-icon="notifications">notifications</span>
                                <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
                            </button>
                            <button className="p-2 text-secondary hover:text-primary transition-colors">
                                <span className="material-symbols-outlined" data-icon="settings">settings</span>
                            </button>
                        </div>
                    </header>
                    <div className="p-margin-desktop max-w-container-max mx-auto w-full">
                        <div className="mb-10">
                            <h1 className="font-display-lg text-display-lg-mobile md:text-headline-md text-on-background">Admin Overview</h1>
                            <p className="text-on-surface-variant font-body-md">Welcome back, Here's what's happening with Luggie today.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-12">
                            <div className="bg-surface-container-lowest p-6 rounded-xl custom-shadow-sm hover:-translate-y-1 transition-transform duration-300 border border-surface-container">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-3 bg-primary-container/20 rounded-lg">
                                        <span className="material-symbols-outlined text-primary text-3xl" data-icon="inventory_2">inventory_2</span>
                                    </div>
                                    <span className="text-success text-label-sm font-semibold flex items-center text-green-600">
                                        <span className="material-symbols-outlined text-sm mr-1" data-icon="trending_up">trending_up</span>
                                        +12%
                                    </span>
                                </div>
                                <h3 className="text-on-surface-variant font-label-sm uppercase tracking-wider mb-1">Total Products</h3>
                                <ProductsNum />
                            </div>
                            <div className="bg-surface-container-lowest p-6 rounded-xl custom-shadow-sm hover:-translate-y-1 transition-transform duration-300 border border-surface-container">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-3 bg-secondary-container/30 rounded-lg">
                                        <span className="material-symbols-outlined text-on-secondary-container text-3xl" data-icon="shopping_cart">shopping_cart</span>
                                    </div>
                                    <span className="text-success text-label-sm font-semibold flex items-center text-green-600">
                                        <span className="material-symbols-outlined text-sm mr-1" data-icon="trending_up">trending_up</span>
                                        +8%
                                    </span>
                                </div>
                                <h3 className="text-on-surface-variant font-label-sm uppercase tracking-wider mb-1">Total Orders</h3>
                                <OrdersNum />
                            </div>
                            <div className="bg-surface-container-lowest p-6 rounded-xl custom-shadow-sm hover:-translate-y-1 transition-transform duration-300 border border-surface-container">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-3 bg-tertiary-container/30 rounded-lg">
                                        <span className="material-symbols-outlined text-on-tertiary-container text-3xl" data-icon="group">group</span>
                                    </div>
                                    <span className="text-error text-label-sm font-semibold flex items-center">
                                        <span className="material-symbols-outlined text-sm mr-1" data-icon="trending_flat">trending_flat</span>
                                        0%
                                    </span>
                                </div>
                                <h3 className="text-on-surface-variant font-label-sm uppercase tracking-wider mb-1">Total Clients</h3>
                                <ClientsNum />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-12">
                            <div className="opacity-50 lg:col-span-2 bg-surface-container-lowest p-8 rounded-xl custom-shadow-sm border border-surface-container flex flex-col">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="font-headline-md text-on-surface">Sales Performance</h2>
                                    <select className="bg-surface border-outline-variant rounded-lg text-label-sm px-3 py-1 outline-none focus:ring-1 focus:ring-primary">
                                        <option>Last 7 Days</option>
                                        <option>Last 30 Days</option>
                                    </select>
                                </div>
                                <div className="flex-1 flex items-end justify-between h-64 gap-4 px-4 pb-4 border-b border-outline-variant">
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-2/5">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">MON</span>
                                    </div>
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-[65%]">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">TUE</span>
                                    </div>
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-[85%]">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">WED</span>
                                    </div>
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-[55%]">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">THU</span>
                                    </div>
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-[95%]">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">FRI</span>
                                    </div>
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-[45%]">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">SAT</span>
                                    </div>
                                    <div className="w-full flex flex-col items-center gap-2 group">
                                        <div className="w-full bg-primary-container/20 rounded-t-lg relative flex items-end overflow-hidden group-hover:bg-primary-container transition-colors h-[30%]">
                                            <div className="w-full bg-primary chart-bar h-0"></div>
                                        </div>
                                        <span className="text-[10px] text-on-surface-variant font-bold">SUN</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-surface-container-lowest p-8 rounded-xl custom-shadow-sm border border-surface-container">
                                <h2 className="font-headline-md text-on-surface mb-6">Inventory Status</h2>
                                <Categories />
                                <div className="mt-10 pt-6 border-t border-outline-variant">
                                    <button disabled={true} className="opacity-65 w-full py-3 bg-primary-container text-on-primary-container font-bold rounded-lg transition-all transform active:scale-95">
                                        Generate Full Report
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Footer />
                </main>
            </div>

        </div>
    )
}


{/* <script>
        document.addEventListener('DOMContentLoaded', () => {
            // Animate chart bars on load
            const bars = document.querySelectorAll('.chart-bar');
            setTimeout(() => {
                    bars.forEach(bar => {
                        const parentHeight = bar.parentElement.style.height;
                        bar.style.height = '100%';
                    });
            }, 500);

                // Active State Logic - Ensure Dashboard is highlighted
                const currentPath = window.location.pathname;
                const navLinks = document.querySelectorAll('aside nav a');
            
            navLinks.forEach(link => {
                    link.addEventListener('click', (e) => {
                        navLinks.forEach(l => l.classList.remove('sidebar-active', 'bg-primary-container', 'text-on-primary-container', 'font-bold'));
                        navLinks.forEach(l => l.classList.add('text-secondary'));
                        link.classList.add('sidebar-active');
                        link.classList.remove('text-secondary');
                    });
            });
        });
            </script> */}