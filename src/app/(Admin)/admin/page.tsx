'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { capitalize } from '@mui/material';
import AdminSidebar from '@/app/components/SideBar';

interface Order {
  id: string;
  date: Date;
  products: {
    image: string;
    name: string;
    price: number;
  };
  user: {
    name: string;
  };
  total_price: number;
  status: string;
}

interface Request {
  id: string;
  status: string;
  date: string;
  request_name: string;
  design_user: string;
  requests: {
    quantity: number;
    design_admin: string;
  };
  user: {
    name: string;
  };
}

const History = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [openedTab, setOpenedTab] = useState("order");

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/admin/transaction/history');
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setOrders(data.dataOrder || []);
      setRequests(data.dataRequest || []);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleOnClickOrder = () => {
    setOpenedTab("order")
  }
  const handleOnClickRequest = () => {
    setOpenedTab("request")
  }

  const renderCards = (data: any[], type: string) => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((item, index) => (
          <div
            key={index}
            className="bg-white shadow-md rounded-lg p-4 flex flex-col justify-between"
          >
            {type === "order" && (
              <>
                <img
                  src={item.products.image}
                  alt={item.products.name}
                  className="h-32 w-full object-cover rounded-md mb-4"
                />
                <h3 className="text-lg font-semibold">
                  {item.products.name}
                </h3>
                <p className="text-gray-600">Date: {new Date(item.date).toLocaleDateString()}</p>
                <p className="text-gray-600">Status: {item.status}</p>
              </>
            )}
            {type === "request" && (
              <>
                <h3 className="text-lg font-semibold">
                  {item.request_name}
                </h3>
                <p className="text-gray-600">Quantity: {item.requests?.quantity ?? 0}</p>
                <p className="text-gray-600">Status: {item.status}</p>
              </>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col items-center justify-center">
      <title>History Admin</title>
      <main className="flex-grow w-full py-10">
        <div className="overflow-hidden mx-auto p-5 px-4 md:px-32">
          <AdminSidebar />
          <div className='flex flex-row justify-center gap-8 text-2xl font-bold text-[#0B3B49] mb-4'>
            <div className='flex flex-col items-center gap-1'>
              <h2 onClick={handleOnClickOrder} className='cursor-pointer'>Order</h2>
              <div className={`bg-[#0B3B49] h-1 transition-all ${openedTab == "order" ? "w-10" : "w-4"}`}></div>
            </div>
            <div className='flex flex-col items-center gap-1'>
              <h2 onClick={handleOnClickRequest} className='cursor-pointer'>Request</h2>
              <div className={`bg-[#0B3B49] h-1 transition-all ${openedTab == "request" ? "w-10" : "w-4"}`}></div>
            </div>
          </div>
          <div className={`overflow-x-auto ${openedTab == "order" ? "" : "hidden"}`}>
            {openedTab === "order" && renderCards(orders, "order")}
            {openedTab === "request" && renderCards(requests, "request")}
          </div>
        </div>
      </main>
      <div id="snap-container"></div>
    </div>
  );
};

export default History;