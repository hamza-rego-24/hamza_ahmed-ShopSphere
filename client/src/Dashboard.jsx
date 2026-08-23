import { useNavigate } from "react-router-dom";
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { useAuth } from "./Auth";
import AdminDashboard from "./AdminDashboard";
import UserDashboard from "./UserDashboard";
import Spinner from "./components/Spinner";


export default function Dashboard() {
    const {user, loading} = useAuth();
    const {isAdmin} = user;
    if(loading){
        return(<Spinner />)
    }
    console.log(isAdmin);
    if(isAdmin){
        return (<AdminDashboard />)
    }else{
        return (<UserDashboard />)
    }
}