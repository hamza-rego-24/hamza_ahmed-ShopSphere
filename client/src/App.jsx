import { useState, useEffect } from 'react'
import Dashboard from './Dashboard'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './Auth';
import { ToastProvider, useToast } from './ToastContext';
import PrivateRoute from './privateRoute';
import AdminRoute from './AdminRoute';
import Login from './Login'
import Cart from './Cart'
import Search from './Search'
import { ProdProvider } from './productsContext';
import { CartProvider } from './cartContext';
import ProductDetails from './ProductDetails'
import Orders from './Orders'
import { OrdersProvider } from './ordersContext'
import SignUp from './SignUp'
import UserProfile from './UserProfile'
import AdminAllProducts from './AdminAllProducts'
import AdminAllOrders from './AdminAllOrders'
import AdminAllUsers from './AdminAllUsers'
import { ClientsProvider } from './clientsContext'
import api, { extractErrorMessage, extractSuccessMessage } from './Axios'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10,    // 10 minutes
      retry: 1,                 // retry once
    },
    mutations: {
      onError: (error) => {
        console.error(`Global Mutation Error: ${error.message}`);
      },
    },
  },
});

/**
 * Inner component that sets up the global Axios interceptor
 * after ToastProvider is available in the tree.
 */
function AxiosInterceptorSetup() {
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => {
        // Show success toast only for mutation methods (POST, PATCH, PUT, DELETE)
        // Do NOT toast for GET queries to avoid UI flooding
        const method = response.config?.method?.toLowerCase();
        const isMutation = ['post', 'patch', 'put', 'delete'].includes(method);
        if (isMutation) {
          const msg = extractSuccessMessage(response);
          if (msg) {
            showSuccess(msg);
          }
        }
        return response;
      },
      (error) => {
        // Only show error toast for mutations — skip GET queries (e.g. /profile 401)
        const method = error.config?.method?.toLowerCase();
        const isMutation = ['post', 'patch', 'put', 'delete'].includes(method);
        const status = error.response?.status;

        if (isMutation) {
          const msg = extractErrorMessage(error);
          showError(msg);
        }

        // Redirect to login on 401, but avoid re-render loop by checking current path
        if (status === 401) {
          const currentPath = window.location.pathname;
          if (currentPath !== '/login' && currentPath !== '/sign-up') {
            window.location.replace("/login");
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, [showSuccess, showError]);

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <AxiosInterceptorSetup />
            <Routes>
              <Route path='/' element={<Navigate to="/dashboard" replace />} />
              <Route path='/dashboard' element={<PrivateRoute><Dashboard /></PrivateRoute>}></Route>
              <Route path='/login' element={<Login />}></Route>
              <Route path='/sign-up' element={<SignUp />}></Route>
              <Route path='/cart' element={<CartProvider><PrivateRoute><Cart /></PrivateRoute></CartProvider>}></Route>
              <Route path='/search' element={<ProdProvider><PrivateRoute><Search /></PrivateRoute></ProdProvider>}></Route>
              <Route path='/product/:id' element={<PrivateRoute><ProductDetails /></PrivateRoute>}></Route>
              <Route path='/orders' element={<OrdersProvider><PrivateRoute><Orders /></PrivateRoute></OrdersProvider>}></Route>
              <Route path='/profile' element={<PrivateRoute><UserProfile /></PrivateRoute>}></Route>
              <Route path='/all-products' element={<ProdProvider><AdminRoute><AdminAllProducts /></AdminRoute></ProdProvider>}></Route>
              <Route path='/all-orders' element={<OrdersProvider><AdminRoute><AdminAllOrders /></AdminRoute></OrdersProvider>}></Route>
              <Route path='/all-users' element={<ClientsProvider><AdminRoute><AdminAllUsers /></AdminRoute></ClientsProvider>}></Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
