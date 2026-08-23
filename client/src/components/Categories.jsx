import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../Auth';
import Spinner from './Spinner';
import api from '../Axios'
import axios from 'axios'


async function fetchAllProducts() {
    try {
        let res = await api.get('/products-all', { withCredentials: true });
        return res.data.products
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function Categories() {
    const { user, loading: authLoading } = useAuth();
    const userId = user?.userId;
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['categories'],
        queryFn: () => fetchAllProducts(),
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

    let electronicsCount = data.filter((i) => i.category === 'electronics').length;
    let fashionCount = data.filter((i) => i.category === 'fashion').length;
    let homeCount = data.filter((i) => i.category === 'home').length;
    let total = electronicsCount + fashionCount + homeCount;
    let electronicsPercent = electronicsCount * 100 / total;
    let fashionPercent = fashionCount * 100 / total;
    let homePercent = homeCount * 100 / total;


    let titles = ['electronics', 'home decor', 'fashion']
    let percentages = [electronicsPercent, fashionPercent, homePercent]
    let colors = ['bg-primary', 'bg-secondary', 'bg-tertiary'];

    return (
        <div className="space-y-6">
            {titles.map((item, index) => {
                return (
                    <div key={index} className="space-y-2">
                        <div className="flex justify-between text-label-sm">
                            <span className="text-on-surface">{item}</span>
                            <span className="font-bold">{percentages[index]}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                            <div
                                className={`${colors[index]} h-full`}
                                style={{ width: `${percentages[index]}%` }}
                            ></div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}