import React, { useState } from 'react';
import { Search, ShoppingCart, Trash2, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ENDPOINTS } from '../config';

export default function POSTerminal() {
  const { products, loadingStates, errorStates, cart, addToCart, removeFromCart, clearCart, token, authUser, fetchDashboardData } = useApp();
  const [search, setSearch] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(null);

  if (loadingStates.products) return <div className="flex h-full w-full items-center justify-center"><Loader2 className="w-8 h-8 text-brand animate-spin" /></div>;
  if (errorStates.products) return <div className="text-red-600">Error: {errorStates.products}</div>;

  const safeProducts = products ?? [];
  const normalizedSearch = search.toLowerCase();
  const filtered = safeProducts.filter((p) => {
    const name = (p.name ?? '').toLowerCase();
    const sku = (p.sku ?? '').toLowerCase();
    return name.includes(normalizedSearch) || sku.includes(normalizedSearch);
  });

  const cartItems = cart.map((item) => {
    const currentProduct = safeProducts.find((p) => (p._id || p.id) === (item._id || item.id));
    const currentPrice = currentProduct?.price ?? currentProduct?.sellingPrice ?? item.price ?? item.sellingPrice ?? 0;
    return { ...item, currentPrice };
  });

  const subtotal = cartItems.reduce((sum, item) => sum + (item.currentPrice * item.quantity), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setCheckoutLoading(true);
    setCheckoutError(null);
    setCheckoutSuccess(null);

    try {
      const response = await fetch(ENDPOINTS.ORDER_CREATE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          customer: null,
          cashier: authUser?._id || authUser?.id,
          products: cartItems.map((item) => ({
            productId: item._id || item.id,
            price: Number(item.currentPrice),
            quantity: Number(item.quantity || 1),
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || 'Checkout failed');
      }

      clearCart();
      if (typeof fetchDashboardData === 'function') {
        fetchDashboardData();
      }
      setCheckoutSuccess('Sale completed and saved to the database');
    } catch (error) {
      setCheckoutError(error.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="flex h-full gap-6 items-start">
      <div className="flex-1 space-y-6 overflow-y-auto h-full pr-1">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input type="text" placeholder="Search products or scan barcode..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-brand" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((product, idx) => (
            <div key={product._id || product.sku?.trim() || product.id || `product-${idx}`} onClick={() => addToCart(product)} className="bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer hover:shadow-md flex flex-col justify-between">
              <div className="p-4 space-y-3">
                <div className="space-y-2">
                  <h5 className="font-bold text-slate-800 text-sm">{product.name}</h5>
                  <p className="text-xs text-slate-400">SKU: {product.sku}</p>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-brand">${Number(product.price ?? product.sellingPrice ?? 0).toFixed(2)}</span>
                  <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded">{product.stock} in stock</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-[380px] bg-white border border-slate-200 rounded-2xl flex flex-col h-full shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100"><h4 className="font-bold text-slate-800 text-base">Current Sale</h4></div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2"><ShoppingCart size={36} className="text-slate-300" /><p className="text-sm font-medium">Cart is empty</p></div>
          ) : (
            cartItems.map((item, idx) => {
              const itemKey = item._id || item.id || item.sku || `cart-${idx}`;
              const itemId = item._id || item.id;
              return (
                <div key={itemKey} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl">
                  <div className="text-sm">
                    <p className="font-bold text-slate-800 leading-tight">{item.name}</p>
                    <p className="text-xs text-slate-400 mt-1">${item.currentPrice.toFixed(2)} x {item.quantity}</p>
                  </div>
                  <button onClick={() => removeFromCart(itemId)} className="text-slate-400 hover:text-red-500 p-1.5 rounded-xl hover:bg-red-50"><Trash2 size={16} /></button>
                </div>
              );
            })
          )}
        </div>
        <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between text-slate-500"><span>Subtotal</span><span className="font-semibold text-slate-700">${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-slate-500"><span>Tax (8%)</span><span className="font-semibold text-slate-700">${tax.toFixed(2)}</span></div>
            <hr className="border-slate-200 my-1" />
            <div className="flex justify-between text-base font-bold text-slate-900"><span>Total</span><span className="text-brand">${total.toFixed(2)}</span></div>
          </div>
          {checkoutError && <div className="text-red-600 text-sm">{checkoutError}</div>}
          {checkoutSuccess && <div className="text-emerald-600 text-sm">{checkoutSuccess}</div>}
          <button onClick={handleCheckout} disabled={cart.length === 0 || checkoutLoading} className="w-full bg-brand hover:bg-brand-hover disabled:bg-slate-200 text-white py-3 rounded-xl font-bold">{checkoutLoading ? 'Processing...' : 'Checkout'}</button>
        </div>
      </div>
    </div>
  );
}