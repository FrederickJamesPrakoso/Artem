'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { capitalize } from '@mui/material';
import AdminSidebar from '@/app/components/SideBar';
import ProfitChart from '@/app/components/ProfitChart';
import withSession from '@/app/components/WithSession';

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

  const groupedOrders = orders.reduce((acc: { [key: string]: Order[] }, order: Order) => {
    if (!acc[order.user.name]) {
      acc[order.user.name] = [];
    }
    acc[order.user.name].push(order);
    return acc;
  }, {});

  const handleOnClickOrder = () => {
    setOpenedTab("order")
  }
  const handleOnClickRequest = () => {
    setOpenedTab("request")
  }

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col items-center justify-center">
      <title>History Admin</title>
      <main className="flex-grow w-full py-10">

        <div className="overflow-hidden mx-auto p-5 px-4 md:px-32">
        <ProfitChart/>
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
            <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
              <thead className="rounded-lg">
                <tr className="bg-[#0B3B49] text-[#FFECD1]">
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">Nama User</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Produk</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Tanggal</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-r-lg">Status</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(groupedOrders).map((userName) => {
                  const userOrders = groupedOrders[userName];
                  const concatenatedProducts = userOrders.map(order => order.products.name).join(', ');

                  return (
                    <React.Fragment key={userName}>
                      <tr className={`bg-[#FFECD1] transition-opacity duration-200`}>
                        <td className="px-2 md:px-5 py-5 text-center text-sm">{userName}</td>
                        <td className="px-2 md:px-5 py-5 text-center text-sm">{concatenatedProducts}</td>
                        <td className="px-2 md:px-5 py-5 text-center text-sm">{new Date(userOrders[0].date).toLocaleDateString('id')}</td>
                        <td className="px-2 md:px-5 py-5 text-center text-sm">
                          <div>
                            {capitalize(userOrders[0].status)}
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={`overflow-x-auto ${openedTab == "request" ? "" : "hidden"}`}>
            <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
              <thead className="rounded-lg">
                <tr className="bg-[#0B3B49] text-[#FFECD1]">
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">Nama User</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Produk</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Tanggal</th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-r-lg">Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request, index) => (
                  <tr key={index} className={`bg-[#FFECD1] transition-opacity duration-200`}>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{request.user.name}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{request.request_name}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{new Date(request.date).toLocaleDateString('id')}</td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">{request.status === "PAYMENT_PENDING" ? "PAYMENT PENDING" : request.status}</td>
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

export default withSession(History);
