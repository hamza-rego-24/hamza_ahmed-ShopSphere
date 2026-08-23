import {Navigate, useLocation} from 'react-router-dom';
import { useAuth} from './Auth';
import Spinner from "./components/Spinner";

function PrivateRoute({children}){
    const location = useLocation();
    const { user, loading } = useAuth();
    if(loading){
        return (
            <div className="flex items-center justify-center h-screen w-full">
                <Spinner />
            </div>
        )
    }
    if(!user){
        return <Navigate to="/login" state={{from: location.pathname}} replace />
    }
    return children;
}

export default PrivateRoute;