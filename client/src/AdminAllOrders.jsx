
{/* <script>
        // Simple interactive feedback for table rows
        document.querySelectorAll('tbody tr').forEach(row => {
            row.addEventListener('click', () => {
                // Future functionality: navigate to order detail
                console.log('Opening order details for: ' + row.cells[0].textContent);
            });
        });

        // Search bar highlight animation
        const searchInput = document.querySelector('input[placeholder="Ex: #LUM-12345"]');
        searchInput.addEventListener('focus', () => {
            searchInput.parentElement.classList.add('scale-[1.01]');
        });
        searchInput.addEventListener('blur', () => {
            searchInput.parentElement.classList.remove('scale-[1.01]');
        });
    </script> */}


import AllOrdersList from "./components/AllOrdersList";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";

export default function AdminAllOrders() {
    return (
        <div className="bg-surface text-on-surface">
            <div className="flex min-h-screen">
                <Sidebar activePage="all-orders" />
                <main className="flex-1 flex flex-col min-w-0">
                    <div className="flex-grow max-w-container-max mx-auto w-full px-margin-desktop py-12">
                        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div>
                                <h1 className="font-display-lg text-display-lg text-on-surface mb-2">Order Management</h1>
                                <p className="text-secondary font-body-md text-body-md">Manage, track, and fulfill customer orders across all channels.</p>
                            </div>
                        </div>
                        <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl overflow-hidden shadow-elevation-1">
                            <AllOrdersList />
                        </div>
                    </div>
                    <Footer />
                </main>
            </div>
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