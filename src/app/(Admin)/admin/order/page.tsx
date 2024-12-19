'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { capitalize } from '@/utils/capitalize';
import AdminSidebar from '@/app/components/SideBar';
import { Chart } from 'react-google-charts';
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
  quantity: number;
  total_price: number;
  size: string;
  color: string;
  status: string;
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isOpen, setIsOpen] = useState(true);
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null);

  const toggleDropdown = (userName: string) => {
    setSelectedUserName(selectedUserName === userName ? null : userName);
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/admin/order');
      const data = await response.json();
      
      if (Array.isArray(data.data)) {
        setOrders(data.data);
      } else {
        console.error(data.data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const orderStatusCounts = orders.reduce((acc: { [key: string]: number }, order: Order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});

  const chartData = [
    ['Status', 'Count'],
    ...Object.entries(orderStatusCounts).map(([status, count]) => [capitalize(status), count]),
  ];

  const chartOptions = {
    title: 'Order Status Distribution',
    is3D: true,
    backgroundColor: '#F5F5F5',
    slices: {
      0: { color: '#4CAF50' },
      1: { color: '#FFC107' },
      2: { color: '#F44336' },
    },
  };

  const groupedOrders = orders.reduce((acc: { [key: string]: Order[] }, order: Order) => {
    if (!acc[order.user.name]) {
      acc[order.user.name] = [];
    }
    acc[order.user.name].push(order);
    return acc;
  }, {});

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col items-center justify-center">
      <title>Order Admin</title>
      <main className="flex-grow w-full py-10 px-2 md:px-10 lg:px-32">
        <div className="shadow-md overflow-hidden mx-auto p-5">
          {/* Sidebar and table code goes here */}
          <Chart
            chartType="PieChart"
            width="100%"
            height="400px"
            data={chartData}
            options={chartOptions}
          />
          <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
            {/* Table head and body code goes here */}
          </table>
        </div>
        <div className="shadow-md overflow-hidden mx-auto p-5">
          <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
            <thead className="rounded-lg">
              <tr className="bg-[#0B3B49] text-[#FFECD1]">
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">Nama User</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Produk</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Status</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Detail</th>     
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-r-lg"></th>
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
                      <td className="px-2 md:px-5 py-5 text-center text-sm">
                        {userOrders[0].status === 'DONE' ? (
                          <input type="checkbox" checked disabled />
                        ) : (
                          <input type="checkbox" disabled />
                        )}
                        <div>
                          {capitalize(userOrders[0].status)}
                        </div>
                      </td>
                      <td className="px-2 md:px-5 py-5 text-center text-lg font-semibold">
                        <button onClick={() => toggleDropdown(userName)} className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 focus:ring-indigo-500">Detail</button>
                      </td>
                    </tr>
                    {selectedUserName === userName && (
                      <tr className="bg-white">
                        <td colSpan={6} className="px-2 md:px-5 py-5">
                          <div className="shadow-md overflow-hidden mx-auto p-5">
                            <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
                              <thead className="rounded-lg">
                                <tr className="bg-[#0B3B49] text-[#FFECD1]">
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">Gambar Produk</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Produk</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Ukuran</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Warna</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Tanggal</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Harga</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Jumlah</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Subtotal</th>
                                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-r-lg"></th>
                                </tr>
                              </thead>
                              <tbody>
                                {userOrders.map((order) => (
                                  <tr key={order.id} className={`bg-[#FFECD1] transition-opacity duration-200`}>
                                    <td className="px-2 md:px-5 py-5 text-sm rounded-l-lg">
                                      <div className="flex justify-center">
                                        {order.products && order.products.image && (
                                          <img src={order.products.image} alt={order.products.name} className="w-32 h-32 p-2 object-cover border-4 border-[#0B3B49] rounded-lg" />
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">{order.products.name}</td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">{order.size}</td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">{capitalize(order.color)}</td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">{new Date(userOrders[0].date).toLocaleDateString('id')}</td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">Rp. {order.products.price.toLocaleString('id')}</td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">{order.quantity}</td>
                                    <td className="px-2 md:px-5 py-5 text-center text-sm">Rp. {(order.products.price * order.quantity).toLocaleString('id')}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            <div className="flex justify-end items-center mt-5">
                              <div className="text-right">
                                <div className="text-lg font-semibold">Total:<span className="ml-5 text-lg font-semibold">
                                  Rp. {userOrders.reduce((acc, order) => acc + order.total_price, 0).toLocaleString('id')}
                                </span></div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
      <div id="snap-container"></div>
    </div>
  );
};

export default withSession(Orders);