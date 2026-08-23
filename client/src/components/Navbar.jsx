import { useNavigate } from 'react-router-dom';



export default function Navbar() {
    const navigate = useNavigate();

    function cartRedirect(e) {
        e.preventDefault();
        navigate("/cart");
    }

    return (
        <header className="w-full sticky top-0 z-50 bg-surface shadow-[0px_10px_30px_rgba(0,0,0,0.08)]">
            <div className="flex justify-between items-center h-20 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
                <div onClick={() => {navigate('/dashboard')}} className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg font-black text-primary hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer">
                    Luggie
                </div>
                <div className="flex items-center space-x-4">
                    <button className="text-secondary hover:text-primary transition-colors duration-200 hover:-translate-y-0.5 transform" onClick={(e) => { e.preventDefault(); navigate("/search"); }}>
                        <span className="material-symbols-outlined">search</span>
                    </button>
                    <button className="text-secondary hover:text-primary transition-colors duration-200 hover:-translate-y-0.5 transform" onClick={(e) => { e.preventDefault(); navigate("/orders"); }}>
                        <span className="material-symbols-outlined">receipt_long</span>
                    </button>
                    <button className="text-secondary hover:text-primary transition-colors duration-200 hover:-translate-y-0.5 transform" onClick={(e) => { e.preventDefault(); navigate("/profile"); }}>
                        <span className="material-symbols-outlined">person</span>
                    </button>
                    <button className="bg-primary-container text-on-primary-container px-4 py-2 rounded-lg font-label-sm text-label-sm font-semibold flex items-center hover:-translate-y-0.5 transition-transform duration-200 shadow-[0px_4px_20px_rgba(0,0,0,0.05)]" onClick={(e) => { cartRedirect(e) }}>
                        <span className="material-symbols-outlined mr-2">shopping_cart</span>
                        Cart
                    </button>
                </div>
            </div>
        </header>
    )
}