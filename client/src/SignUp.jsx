import { useState, useEffect } from 'react';
import { useAuth } from './Auth';
import { useNavigate, useLocation } from 'react-router-dom';
import Spinner from './components/Spinner'
import api from './Axios'

export default function SignUp() {
    const { loading: authLoading } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from || "/dashboard";
    const [view, setView] = useState(false);


    async function signUp(credentials) {
        try {
            setLoading(true);
            let res = await api.post('/sign-up', credentials, { withCredentails: true });
            if (res.status === 201){
                await new Promise(  resolve => setTimeout(resolve, 1500));
                navigate('/login');
            }
            return res.data.msg || res.data.message
        } catch (err) {
            return `an error happened ${err}`;
        }
    }
    const handleClick = (e) => {
        e.preventDefault();
        let credentials = { name, email, password }
        let msg = signUp(credentials);
        setLoading(false);
    }

    if (authLoading) {
        return (
            <div className="flex justify-center items-center w-screen h-screen font-bold text-2xl">
                Loading...<Spinner />
            </div>
        )
    }

    return (
        <div className="h-full bg-background text-on-surface antialiased font-body-md selection:bg-primary-container selection:text-on-primary-container">
            <div className="flex min-h-full">
                <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
                    <div className="mx-auto w-full max-w-sm lg:w-96">
                        <div>
                            <a className="font-display-lg text-display-lg text-primary tracking-tight font-black transition-opacity hover:opacity-80" href="#">
                                Luggie
                            </a>
                            <h2 className="mt-8 font-headline-md text-headline-md tracking-tight text-on-surface">
                                Welcome back
                            </h2>
                            <p className="mt-2 text-body-md text-on-surface-variant">
                                Already have an account?
                                <a href='/login' className="ml-1 font-semibold text-primary hover:text-primary-fixed-dim transition-colors duration-200">
                                    Log in
                                </a>
                            </p>
                        </div>
                        <div className="mt-10">
                            <div>
                                <form className="space-y-6" disabled={loading} onSubmit={e => { handleClick(e) }}>
                                    <div>
                                        <label className="block font-label-sm text-label-sm text-on-surface mb-2" htmlFor="email">
                                            User Name
                                        </label>
                                        <div className="mt-1 relative rounded-DEFAULT shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <span className="material-symbols-outlined text-outline">person</span>
                                            </div>
                                            <input onChange={e => { setName(e.target.value) }} className="block w-full pl-10 pr-3 py-3 border border-outline-variant rounded-DEFAULT bg-surface text-on-surface placeholder-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all duration-200" id="name" name="name" placeholder="John Wick" required="" type="text" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block font-label-sm text-label-sm text-on-surface mb-2" htmlFor="email">
                                            Email address
                                        </label>
                                        <div className="mt-1 relative rounded-DEFAULT shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <span className="material-symbols-outlined text-outline">mail</span>
                                            </div>
                                            <input onChange={e => { setEmail(e.target.value) }} autoComplete="email" className="block w-full pl-10 pr-3 py-3 border border-outline-variant rounded-DEFAULT bg-surface text-on-surface placeholder-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all duration-200" id="email" name="email" placeholder="you@example.com" required="" type="email" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block font-label-sm text-label-sm text-on-surface mb-2" htmlFor="password">
                                            Password
                                        </label>
                                        <div className="mt-1 relative rounded-DEFAULT shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <span className="material-symbols-outlined text-outline">lock</span>
                                            </div>
                                            <input onChange={e => { setPassword(e.target.value) }} autoComplete="current-password" className="block w-full pl-10 pr-3 py-3 border border-outline-variant rounded-DEFAULT bg-surface text-on-surface placeholder-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all duration-200" id="password" name="password" placeholder="••••••••" required="" type="password" />
                                        </div>
                                    </div>
                                    <div>
                                        <button className="flex w-full justify-center rounded-lg bg-primary-container px-3 py-3 font-label-sm text-label-sm text-on-primary-container hover:bg-primary-fixed-dim focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-200 transform hover:-translate-y-0.5 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0px_10px_30px_rgba(0,0,0,0.08)]" disabled={loading ? true : false} type="submit">
                                            {loading ? 'Loading...' : 'Sign Up'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                            <div className="mt-10">
                                <div className="relative">
                                    <div aria-hidden="true" className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-surface-variant"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm font-medium leading-6">
                                        <span className="bg-background px-6 text-on-surface-variant">Or continue with</span>
                                    </div>
                                </div>
                                <div className="mt-6 grid grid-cols-2 gap-4">
                                    <a className="opacity-50 flex w-full items-center justify-center gap-3 rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-on-surface shadow-sm ring-1 ring-inset ring-outline-variant hover:bg-surface-container-low transition-colors duration-200 cursor-default">
                                        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
                                            <path d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z" fill="#EA4335"></path>
                                            <path d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z" fill="#4285F4"></path>
                                            <path d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z" fill="#FBBC05"></path>
                                            <path d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.26538 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z" fill="#34A853"></path>
                                        </svg>
                                        <span className="text-sm font-semibold leading-6">Google</span>
                                    </a>
                                    <a className="opacity-50 flex w-full items-center justify-center gap-3 rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-on-surface shadow-sm ring-1 ring-inset ring-outline-variant hover:bg-surface-container-low transition-colors duration-200 cursor-default">
                                        <svg aria-hidden="true" className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                                            <path clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" fillRule="evenodd"></path>
                                        </svg>
                                        <span className="text-sm font-semibold leading-6">GitHub</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="relative hidden w-0 flex-1 lg:block bg-surface-container-low">
                    <div className="absolute inset-0 h-full w-full object-cover bg-cover bg-center bg-gradient-to-bl from-primary-fixed-dim to-primary-fixed">
                    </div>
                    <div className="absolute inset-0 bg-primary/10 mix-blend-multiply"></div>
                </div>
            </div>
        </div>
    )
}