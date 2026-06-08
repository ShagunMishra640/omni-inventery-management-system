import React, { createContext, useContext, useState, useEffect } from 'react';
import { ENDPOINTS } from '../config';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user] = useState({ name: 'Admin User', role: 'Administrator' });
  const [authUser, setAuthUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('token');
    return stored && stored !== 'null' && stored !== 'undefined' ? stored : null;
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [cart, setCart] = useState([]);

  const [products, setProducts] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [dashboardDetails, setDashboardDetails] = useState(null);

  const [loadingStates, setLoadingStates] = useState({ products: true, users: true, dashboard: true });
  const [errorStates, setErrorStates] = useState({ products: null, users: null, dashboard: null });

  const authHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    const cleanToken = token && token !== 'null' && token !== 'undefined' ? token : null;
    if (cleanToken) {
      headers.Authorization = `Bearer ${cleanToken}`;
    }
    return headers;
  };

  const parseJson = async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Request failed.');
    }
    return data;
  };

  const loginUser = async ({ email, password }) => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await fetch(ENDPOINTS.ADMIN_LOGIN, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }

      setToken(data.token);
      setAuthUser(data.admin || data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.admin || data.user));

      return true;
    } catch (err) {
      setAuthError(err.message);
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const registerUser = async (registerData) => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await fetch(ENDPOINTS.ADMIN_REGISTER, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(registerData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      return true;
    } catch (err) {
      setAuthError(err.message);
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setAuthUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const fetchProducts = async () => {
    try {
      setLoadingStates(p => ({ ...p, products: true }));
      const res = await fetch(ENDPOINTS.PRODUCTS, {
        headers: authHeaders(),
      });

      const payload = await parseJson(res);
      setProducts(payload.data ?? payload.products ?? []);
    } catch (err) {
      setErrorStates(p => ({ ...p, products: err.message }));
    } finally {
      setLoadingStates(p => ({ ...p, products: false }));
    }
  };

  const deleteProduct = async (productId) => {
    const res = await fetch(`${ENDPOINTS.PRODUCTS}/${productId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseJson(res);
    await fetchProducts();
  };

  const updateProduct = async (productId, updatedFields) => {
    const res = await fetch(`${ENDPOINTS.PRODUCTS}/${productId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(updatedFields),
    });
    await parseJson(res);
    await fetchProducts();
  };

  const fetchUsers = async () => {
    try {
      setLoadingStates(p => ({ ...p, users: true }));
      const res = await fetch(ENDPOINTS.USERS, {
        headers: authHeaders(),
      });

      const payload = await parseJson(res);
      setUsersList(payload.users ?? payload.data ?? []);
    } catch (err) {
      setErrorStates(p => ({ ...p, users: err.message }));
    } finally {
      setLoadingStates(p => ({ ...p, users: false }));
    }
  };

  const deleteUser = async (userId) => {
    const res = await fetch(`${ENDPOINTS.USERS}/${userId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseJson(res);
    await fetchUsers();
  };

  const updateUser = async (userId, updatedFields) => {
    const res = await fetch(`${ENDPOINTS.USERS}/${userId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(updatedFields),
    });
    await parseJson(res);
    await fetchUsers();
  };

  const fetchDashboardData = async () => {
    try {
      setLoadingStates(p => ({ ...p, dashboard: true }));
      const [statsRes, detailsRes] = await Promise.all([
        fetch(ENDPOINTS.DASHBOARD_STATS, { headers: authHeaders() }),
        fetch(ENDPOINTS.DASHBOARD_CHARTS, { headers: authHeaders() }),
      ]);

      const statsData = await parseJson(statsRes);
      const detailsData = await parseJson(detailsRes);

      setDashboardStats(statsData.dashboard ?? statsData);
      setDashboardDetails(detailsData.dashboard ?? detailsData);
    } catch (err) {
      setErrorStates(p => ({ ...p, dashboard: err.message }));
    } finally {
      setLoadingStates(p => ({ ...p, dashboard: false }));
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchProducts();
    fetchUsers();
    fetchDashboardData();
  }, [token]);

  const addToCart = (product) => {
    const productKey = product._id || product.id;
    setCart((prev) => {
      const existing = prev.find(item => (item._id || item.id) === productKey);
      if (existing) {
        return prev.map(item => (item._id || item.id) === productKey ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => (item._id || item.id) !== id));
  };
  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider value={{ 
      user: authUser || user,
      authUser,
      token,
      authLoading,
      authError,
      loginUser,
      registerUser,
      logout,
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      products,
      usersList,
      dashboardStats,
      dashboardDetails,
      loadingStates,
      errorStates,
      fetchProducts,
      deleteProduct,
      updateProduct,
      deleteUser,
      updateUser,
      fetchUsers,
      fetchDashboardData,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);