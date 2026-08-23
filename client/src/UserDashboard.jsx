import { useNavigate } from "react-router-dom";
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { useAuth } from "./Auth";
import Spinner from "./components/Spinner";


export default function UserDashboard() {
    const navigate = useNavigate();

    function searchRedirect(e) {
        e.preventDefault();
        navigate("/search");
    }

    return (
        <div className="bg-surface flex flex-col min-h-screen antialiased text-on-surface">
            <Navbar />
            <main className="flex-grow">
                <section className="relative w-full overflow-hidden bg-surface-container-lowest pt-12 md:pt-24 pb-16 md:pb-32 px-margin-mobile md:px-margin-desktop">
                    <div className="max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8 z-10">
                            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg font-black text-on-surface leading-tight">
                                Discover <br /><span className="text-primary-container relative">Brilliance.
                                    <svg className="absolute w-full h-4 -bottom-2 left-0 text-primary-fixed-dim" preserveAspectRatio="none" viewBox="0 0 200 10"><path d="M0 5 Q 100 10 200 5" fill="none" stroke="currentColor" strokeWidth="4"></path></svg>
                                </span><br /> Shop Luggie.
                            </h1>
                            <p className="font-body-lg text-body-lg text-secondary max-w-lg">
                                Elevate your everyday with our curated collection of high-end electronics, fashion, and home essentials. Designed for the modern professional.
                            </p>
                            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                                <button onClick={(e) => { searchRedirect(e) }} className="bg-primary-container text-on-primary-container px-8 py-4 rounded-lg font-label-sm text-label-sm font-bold shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300">
                                    Shop the Collection
                                </button>
                                <button onClick={(e) => { searchRedirect(e) }} className="px-8 py-4 rounded-lg font-label-sm text-label-sm font-semibold text-on-surface border border-outline hover:bg-surface-container-low transition-colors duration-200">
                                    Explore New Arrivals
                                </button>
                            </div>
                        </div>
                        <div className="relative w-full h-[400px] md:h-[600px] rounded-xl overflow-hidden shadow-[0px_10px_30px_rgba(0,0,0,0.08)] group">
                            <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out" data-alt="A brightly lit, minimalist lifestyle product photography shot featuring a sleek, modern gadget or fashion accessory resting on a white marble surface. Warm, optimistic sunlight filters in, creating soft shadows. The overall mood is luxurious, airy, and inviting, perfectly aligning with a high-end white and vibrant yellow brand aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSLexF5-aqucJvJ1r3L8cfSSBbr_1hKLW9vjU8VfLFzwiCwY_d0bD_UatJlbWu4WTCdJK2gdqMVoYFOlRpjGZL_Dw_4Hwz2ggEnap5emjQnsTItr9mVdrrhxNNyPsqAEP3CCB9TTTJVksNtHHNAakw8St-0SyIdrKa4wAccYpXf3TFCLMpgKJwLT2c6HMT9SnbiTWMXgOGD9ii3dk_BLCfm5d7zkYjP9gOhAXbU5d8D6HkTWQ78I13kfSsydu9PLQbJsEOCFdNRA" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </div>
                    </div>
                </section>
                <section className="w-full bg-background py-16 md:py-24 px-margin-mobile md:px-margin-desktop">
                    <div className="max-w-container-max mx-auto space-y-12">
                        <div className="flex justify-between items-end">
                            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">Shop by Category</h2>
                            <a className="font-label-sm text-label-sm text-primary hover:underline underline-offset-4 hidden md:block" href="#">View All Categories</a>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-auto md:h-[500px]">
                            <div onClick={(e) => { searchRedirect(e) }} className="relative rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 group md:col-span-2 md:row-span-1 h-[250px] md:h-full cursor-pointer">
                                <img className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-alt="A sleek, high-end pair of over-ear headphones resting on a minimalist white stand against a very pale grey background. The lighting is soft and studio-quality, emphasizing the premium materials. Subtle warm yellow light accents hint at the brand's vibrant identity. The composition is clean and uncluttered." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtgAtM-spawyFb_9Nq1SL4xUOmh8ca7A01W5DanF8GcvjCNRjD8g3Ad270V6oXVEeq2DmPHGJUY2YgZ9Yujn2CyQ_qhJp8e9VF4JHgKSQZED40YNWsy6yjoU5QlVdFa8BuB5EzThLv7EMMbQqNUwLkdtykV0Bz_5peYKbfgFS4ktNqthW28Ghx2XBeScbSZ37ZsRGfVbBXhL1W9xt1nNNLzoRc5kspDWQWsgAspGKaUmjnJQypjKB2dwcPyIMw7DX1PnjeZgfYoA" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 p-8">
                                    <h3 className="font-headline-md text-headline-md font-bold text-white mb-2">Electronics</h3>
                                    <span className="inline-flex items-center px-4 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white font-label-sm text-label-sm">
                                        Explore <span className="material-symbols-outlined ml-1 text-[16px]">arrow_forward</span>
                                    </span>
                                </div>
                            </div>
                            <div onClick={(e) => { searchRedirect(e) }} className="relative rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 group h-[250px] md:h-[238px] cursor-pointer">
                                <img className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-alt="A minimalist fashion flat-lay featuring a beautifully textured, neutral-toned garment, perhaps a fine knit sweater, draped elegantly on a pristine white surface. Small, subtle gold or yellow accessories complement the piece. The aesthetic is modern, bright, and luxurious, matching the brand's airy, optimistic vibe." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAjO0xOZjfkJ3mCZVPrUgGPwnwVztceRPMgKD5VMFT3Nr7iI5eizxXlH6fwHHhwpp5ESADeza3oOr6QBNRtpBm0-wORPL98zp2XixKRYwPdhXe_W_Ry3BAPeQ2moPpbnonlHTMn4zGRWy8aPPr8fBpwDoQPF6dpDJu92BVNKh9_HYVG4IelH3ckXCABxyrfE0zo_bw5lI_EvOz6ibgQpk3vpkXBuQvMBF4l4Axt2QdpAOnupgILWsWjsOO_QFpkSzZE2cvaTbDMqw" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 p-6">
                                    <h3 className="font-headline-md text-[20px] font-bold text-white mb-1">Fashion</h3>
                                </div>
                            </div>
                            <div onClick={(e) => { searchRedirect(e) }} className="relative rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 group h-[250px] md:h-[238px] cursor-pointer">
                                <img className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-alt="A detail shot of a modern, high-end home decor item—perhaps a sculptural ceramic vase or a sleek designer lamp—sitting on a light oak table. The background is a crisp white wall, bathed in warm, cheerful natural light. The mood is calm, sophisticated, and perfectly aligned with a bright, minimalist aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3xGzGIb85MnBgTSVMDGSF6lZiB88J6bmU-u7wm2prld7t6Kbcd_Z0nV_TGoS805k2mdyztiVpaHt0dMzT-dZcZtFtx5kjB2pv-sM6AKwBt6TeIGcF7vmLvV0C8kLhckPFsObnvJALBdcSL9oIwZDqOVEnc_H6N0gug-oH89ASZXUCYoWVe3uyro7SeZrUDK3ssU6bo2Ij2MZPFXBFMnXaFFEJTP7he9Up6nqjVQNHqPjbcRAlNckOZguJgToKB4oVK2PkTjQScw" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 p-6">
                                    <h3 className="font-headline-md text-[20px] font-bold text-white mb-1">Home</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="w-full bg-surface-container py-16 md:py-24 px-margin-mobile md:px-margin-desktop">
                    <div className="max-w-3xl mx-auto text-center space-y-8 bg-surface p-8 md:p-12 rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/30">
                        <div className="inline-flex justify-center items-center w-16 h-16 rounded-full bg-primary-container text-on-primary-container mb-2">
                            <span className="material-symbols-outlined text-[32px]">mail</span>
                        </div>
                        <h2 className="font-headline-md text-headline-md font-bold text-on-surface">Stay in the Loop</h2>
                        <p className="font-body-md text-body-md text-secondary">Sign up for our newsletter to receive exclusive offers, early access to new arrivals, and curated editorial content.</p>
                        <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto w-full pt-4">
                            <div className="flex-grow relative">
                                <label className="sr-only" htmlFor="email">Email address</label>
                                <input className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-surface focus:border-primary-container focus:ring-2 focus:ring-primary-container transition-all outline-none" id="email" placeholder="Enter your email" type="email" />
                            </div>
                            <button className="bg-on-surface text-surface-container-lowest px-6 py-3 rounded-lg font-label-sm text-label-sm font-bold hover:bg-secondary transition-colors duration-200 flex-shrink-0" type="submit">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}