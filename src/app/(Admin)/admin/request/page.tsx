'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminSidebar from '@/app/components/SideBar';
import { Chart } from 'react-google-charts';
import withSession from '@/app/components/WithSession';

interface Request {
  id: string;
  request_name: string;
  date: string;
  status: string;
  user: {
    name: string;
  };
}

const Requests = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [isOpen, setIsOpen] = useState(true);

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/admin/request');
      const data = await response.json();
      if (Array.isArray(data.data)) {
        setRequests(data.data);
      } else {
        console.error(data.data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  // Calculate status distribution for pie chart
  const calculateStatusDistribution = () => {
    const statusCounts = requests.reduce((acc, request) => {
      acc[request.status] = (acc[request.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return [
      ['Status', 'Count'],
      ...Object.entries(statusCounts).map(([status, count]) => [status, count])
    ];
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const statusData = calculateStatusDistribution();

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col items-center justify-center">
      <title>Request Admin</title>
      <main className="flex-grow w-full py-10">
        <div className="shadow-md overflow-hidden mx-auto p-5 px-4 md:px-32">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-center mb-4">Request Status Distribution</h2>
            <Chart
              chartType="PieChart"
              width="100%"
              height="400px"
              data={statusData}
              options={{
                title: 'Request Status Distribution',
                is3D: true,
                pieSliceText: 'label',
                slices: {
                  0: { color: '#0B3B49' },
                  1: { color: '#FFECD1' },
                  2: { color: '#4682B4' }
                },
                legend: {
                  position: 'bottom',
                  alignment: 'center'
                },

              }}
            />
          </div>
          <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
            <thead className="rounded-lg">
              <tr className="bg-[#0B3B49] text-[#FFECD1]">
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">Nama User</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Produk</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Tanggal</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Status</th>
                <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id} className={`bg-[#FFECD1] transition-opacity duration-200`}>
                  <td className="px-2 md:px-5 py-5 text-center text-sm">{request.user.name}</td>
                  <td className="px-2 md:px-5 py-5 text-center text-sm">{request.request_name}</td>
                  <td className="px-2 md:px-5 py-5 text-center text-sm">{new Date(request.date).toLocaleDateString('id')}</td>
                  <td className="px-2 md:px-5 py-5 text-center text-sm">{request.status}</td>
                  <td className="px-2 md:px-5 py-5 text-center text-lg font-semibold">
                    <Link href={`/admin/request/${request.id}`}>
                      <button className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 focus:ring-indigo-500">Detail</button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <div id="snap-container"></div>
    </div>
  );
};

export default withSession(Requests);