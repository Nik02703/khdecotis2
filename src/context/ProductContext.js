'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { DUMMY_PRODUCTS } from '@/lib/dummyProducts';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [isMounted, setIsMounted] = useState(false);

  const refreshProducts = async () => {
    try {
      const res = await fetch('/api/products?t=' + Date.now());
      if (res.ok) {
        const dbProducts = await res.json();
        setProducts(dbProducts);
        try {
          localStorage.setItem('khd_products_db', JSON.stringify(dbProducts));
        } catch (e) {}
        return dbProducts;
      }
    } catch (err) {
      console.warn('refreshProducts failed:', err);
    }
  };

  useEffect(() => {
    const initProducts = async () => {
      try {
        const stored = localStorage.getItem('khd_products_db');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProducts(parsed);
          }
        }
      } catch (e) {}

      try {
        await refreshProducts();
      } finally {
        setIsMounted(true);
      }
    };
    initProducts();

    const handleFocus = () => {
      refreshProducts();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const addProduct = async (productParams) => {
    const rawProduct = {
      ...productParams,
      images: productParams.images?.length > 0 ? productParams.images : ['https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80'],
      price: Number(productParams.price) || 0,
      oldPrice: Number(productParams.oldPrice) || Math.round(Number(productParams.price) * 1.5),
      colors: productParams.colors || [],
      sizes: productParams.sizes || [],
      productDetails: productParams.productDetails || '',
      responsibleDesign: productParams.responsibleDesign || '',
      care: productParams.care || '',
      isBestseller: !!productParams.isBestseller
    };
    
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rawProduct)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned error status ${res.status}`);
      }
      const newProduct = await res.json();
      setProducts(prev => {
        const updated = [newProduct, ...prev.filter(p => (p._id || p.id) !== (newProduct._id || newProduct.id))];
        try {
          localStorage.setItem('khd_products_db', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
      return newProduct;
    } catch (e) {
      console.error('Failed to add product:', e);
      throw e;
    }
  };

  const removeProduct = async (id) => {
    try {
      if (!id.toString().startsWith('prod_')) { // Real mongo ID vs old dummy local ID
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Failed to delete product (HTTP ${res.status})`);
        }
      }
    } catch (e) {
      console.error('Delete failed:', e);
      throw e;
    }

    setProducts(prev => {
      const updated = prev.filter(p => (p._id || p.id) !== id);
      try {
        localStorage.setItem('khd_products_db', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const editProduct = async (id, updatedParams) => {
    const changes = {
      ...updatedParams,
      price: Number(updatedParams.price),
      oldPrice: Number(updatedParams.oldPrice)
    };

    try {
      if (!id.toString().startsWith('prod_')) { // Real mongo ID
         const res = await fetch(`/api/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(changes)
         });
         if (!res.ok) {
           const errData = await res.json().catch(() => ({}));
           throw new Error(errData.error || `Failed to update product (HTTP ${res.status})`);
         }
      }
    } catch (e) {
      console.error('Edit error:', e);
      throw e;
    }

    setProducts(prev => {
      const updated = prev.map(p => 
        (p._id || p.id) === id 
          ? { ...p, ...changes, images: updatedParams.images?.length > 0 ? updatedParams.images : p.images }
          : p
      );
      try {
        localStorage.setItem('khd_products_db', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  return (
    <ProductContext.Provider value={{ products, addProduct, removeProduct, editProduct, isMounted, refreshProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error("useProducts must be used within ProductProvider");
  return context;
};
