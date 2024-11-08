'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import withSession from '@/app/components/WithSession';

interface Product {
  id: string;
  name: string;
  category: string;
  model: string;
  price: number;
  quantity: number;
}

const Order = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/product')
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setProducts(data.data || [])
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  const router = useRouter();
  const handleOnClickProductItem = (id: string) => {
    router.push('/product/'+id)
  }

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col items-center justify-center">
      <title>Product Admin</title>
      <main className="flex-grow w-full py-10 px-2 md:px-10 lg:px-32">
        <div className="shadow-md overflow-hidden mx-auto p-5">
          <div className={`fixed top-1/2 left-0 transform -translate-y-1/2 z-10 bg-[#0B3B49] p-4 flex flex-col space-y-4 ${isOpen ? 'w-32' : 'w-16'}`}>
            <div className="flex items-center justify-between">
              <button className="text-[#FFECD1] hover:text-white" onClick={() => setIsOpen(!isOpen)}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path>
                </svg>
              </button>
              {isOpen && (
                <Link href="/">
                  <span className="self-center text-l font-semibold whitespace-nowrap text-[#FFECD1]">ARTEM</span>
                </Link>
              )}
            </div>
            {isOpen && (
              <div className="flex flex-col space-y-4">
                <Link href="/admin">
                  <span className="text-[#FFECD1] text-l hover:text-white">History</span>
                </Link>
                <Link href="/admin/order">
                  <span className="text-[#FFECD1] text-l hover:text-white">Order</span>
                </Link>
                <Link href="/admin/request">
                  <span className="text-[#FFECD1] text-l hover:text-white">Request</span>
                </Link>
                <Link href="/admin/product">
                  <span className="text-[#FFECD1] text-l hover:text-white">Product</span>
                </Link>
              </div>
            )}
          </div>
          <div className={`overflow-x-auto`}>
            <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
              <thead className="rounded-lg">
                <tr className="bg-[#0B3B49] text-[#FFECD1]">
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">Nama Produk</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Kategori</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Model</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Harga</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-r-lg">Kuantitas</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className={`bg-[#FFECD1] transition-opacity duration-200 cursor-pointer hover:bg-[#0B3B49] hover:text-[#FFECD1]`} onClick={() => {handleOnClickProductItem(product.id)}}>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{product.name}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{product.category}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{product.model}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{product.price}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{product.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <div id="snap-container"></div>
    </div>
  );
};

export default withSession(Order);
