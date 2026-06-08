import React, { useState } from 'react';
import { Search, Plus, AlertCircle, Edit2, Trash2, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AddProductModal from '../components/AddProductModal';

export default function Inventory() {
  const { products, loadingStates, errorStates, deleteProduct } = useApp();
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  if (loadingStates.products) return <div className="flex h-full w-full items-center justify-center"><Loader2 className="w-8 h-8 text-brand animate-spin" /></div>;
  if (errorStates.products) return <div className="text-red-600">Error: {errorStates.products}</div>;

  const safeProducts = products ?? [];
  const normalizedSearch = search.toLowerCase();
  const filteredProducts = safeProducts.filter((p) => (p.name ?? '').toLowerCase().includes(normalizedSearch));

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setIsOpen(true);
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete ${product.name ?? 'this product'}?`)) return;
    try {
      await deleteProduct(product._id || product.id || product.sku);
    } catch (err) {
      window.alert(err.message || 'Could not delete product.');
    }
  };

  const handleClose = () => {
    setSelectedProduct(null);
    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-3 text-slate-400" size={16} />
          <input type="text" placeholder="Search by name, SKU, or category..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand" />
        </div>
        <button onClick={() => setIsOpen(true)} className="bg-brand hover:bg-brand-hover text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center space-x-2"><Plus size={16} /><span>Add Product</span></button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
        <table className="min-w-full table-auto text-left text-sm">
          <thead className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-100 text-xs">
            <tr>
              <th className="min-w-[220px] px-6 py-3 text-left">PRODUCT</th>
              <th className="min-w-[160px] px-4 py-3">SKU</th>
              <th className="px-4 py-3">CATEGORY</th>
              <th className="px-4 py-3">PRICE</th>
              <th className="px-4 py-3">STOCK</th>
              <th className="px-4 py-3">STATUS</th>
              <th className="pr-6 py-3 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredProducts.map((product, index) => (
              <tr key={product.sku?.trim() || product.id || `product-${index}`} className="hover:bg-slate-50/50">
                <td className="min-w-[220px] p-4 pl-6 font-bold text-slate-900 whitespace-normal">{product.name}</td>
                <td className="min-w-[160px] px-4 py-4 whitespace-normal">{product.sku}</td>
                <td className="px-4 py-4"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium">{product.category}</span></td>
                <td className="px-4 py-4 font-bold">${Number(product.price ?? product.sellingPrice ?? 0).toFixed(2)}</td>
                <td className="px-4 py-4">{product.stock ?? 0}</td>
                <td className="px-4 py-4"><span className={`px-2 py-0.5 rounded text-xs font-medium ${product.stock > 15 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{product.stock > 15 ? 'In Stock' : 'Low Stock'}</span></td>
                <td className="p-4 pr-6 text-right space-x-2">
                  <button onClick={() => handleEdit(product)} className="text-slate-400 hover:text-brand"><Edit2 size={15} /></button>
                  <button onClick={() => handleDelete(product)} className="text-slate-400 hover:text-red-500"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AddProductModal isOpen={isOpen} onClose={handleClose} product={selectedProduct} onSaved={handleClose} />
    </div>
  );
}