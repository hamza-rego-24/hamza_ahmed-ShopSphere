import AllUsersList from "./components/AllUsersList";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";

export default function AdminAllUsers() {
    return (
        <div className="bg-surface text-on-surface">
            <div className="flex min-h-screen">
                <Sidebar activePage="all-users" />
                <main className="flex-1 flex flex-col min-w-0">
                    <div className="flex-grow max-w-container-max mx-auto w-full px-margin-desktop py-12">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                            <div>
                                <h1 className="font-display-lg text-display-lg text-on-surface mb-2">Client Management</h1>
                                <p className="text-on-surface-variant font-body-md text-body-md">View and manage all registered clients from a single interface.</p>
                            </div>
                        </div>
                        <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl overflow-hidden shadow-elevation-1">
                            <AllUsersList />
                        </div>
                    </div>
                    <Footer />
                </main>
            </div>
        </div>
    )
}
