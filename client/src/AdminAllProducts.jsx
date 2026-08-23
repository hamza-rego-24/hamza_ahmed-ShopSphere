import { useState } from "react";
import AllProductsList from "./components/AllProductsList";
import AddProductModal from "./components/AddProductModal";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";

export default function AdminAllProducts() {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="bg-surface text-on-surface">
            <div className="flex min-h-screen">
                <Sidebar activePage="all-products" />
                <main className="flex-1 flex flex-col min-w-0">
                    <div className="flex-grow max-w-container-max mx-auto w-full px-margin-desktop py-12">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                            <div>
                                <h1 className="font-display-lg text-display-lg text-on-surface mb-2">Product Management</h1>
                                <p className="text-on-surface-variant font-body-md text-body-md">Manage your inventory levels, pricing, and product visibility from a single interface.</p>
                            </div>
                            <div className="flex items-center">
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex items-center gap-2 px-6 py-3 bg-primary-container text-on-primary-container font-bold rounded-lg hover:shadow-md hover:-translate-y-0.5 transition-all"
                                >
                                    <span className="material-symbols-outlined">add</span>
                                    <span className="font-label-sm text-label-sm">Add New Product</span>
                                </button>
                            </div>
                        </div>
                        <AllProductsList />
                    </div>
                    <Footer />
                </main>
            </div>

            <AddProductModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    )
}

{/* <script>
        // Simple Interaction logic for bulk actions
    const checkboxes = document.querySelectorAll('tbody input[type="checkbox"]');
    const bulkActions = document.querySelectorAll('button[disabled]');
    const selectAll = document.querySelector('thead input[type="checkbox"]');

    function updateBulkState() {
            const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
            bulkActions.forEach(btn => {
                if (checkedCount > 0) {
        btn.disabled = false;
    btn.classList.remove('opacity-50', 'cursor-not-allowed');
                } else {
        btn.disabled = true;
    btn.classList.add('opacity-50', 'cursor-not-allowed');
                }
            });
        }

        checkboxes.forEach(cb => {
        cb.addEventListener('change', updateBulkState);
        });

    if (selectAll) {
        selectAll.addEventListener('change', (e) => {
            checkboxes.forEach(cb => cb.checked = e.target.checked);
            updateBulkState();
        });
        }
</script> */}