import Footer from './components/Footer';
import Navbar from './components/Navbar';
import OrdersList from './components/OrdersList';

export default function Orders() {
    return (
        <div className="bg-surface text-on-surface min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
                    <div>
                        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-2">My Orders</h1>
                        <p className="font-body-lg text-body-lg text-secondary">Manage your purchases and track shipments.</p>
                    </div>
                </div>
                <OrdersList />
                {/* <!-- Pagination or Load More --> */}
            </main>
            <Footer />

        </div>
    )
}

{/* <script>
        // Micro-interaction for status pills
        document.querySelectorAll('.status-pill-shimmer').forEach(pill => {
                    pill.addEventListener('mouseenter', () => {
                        pill.style.animation = 'pulse 1.5s infinite';
                    });
            pill.addEventListener('mouseleave', () => {
                    pill.style.animation = 'none';
            });
        });
            </script> */}