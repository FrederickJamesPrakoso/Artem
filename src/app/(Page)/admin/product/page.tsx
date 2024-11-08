"use client";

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
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    author: "",
    name: "",
    category: "",
    model: "",
    image: null,
    description: "",
    price: 0,
    rating: 0,
    quantity: 0,
    color: "",
    size: "",
  });

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/product");
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setProducts(data.data || []);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const router = useRouter();
  const handleOnClickItem = (id: string) => {
    router.push("/product/" + id);
  };

  const handleOnDeleteItem = async (id: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/product/" + id, {
        method: "DELETE"
      })
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      fetchProducts();
      setIsLoading(false);
    }
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    const files = (e.target as HTMLInputElement).files;
    if (files && files.length > 0) {
      const file = files[0];
      const validExtensions = ["image/jpeg", "image/png", "image/jpg"];
      if (!validExtensions.includes(file.type)) {
        setError("Harap upload gambar dengan ekstensi jpeg, png, jpg");
        return;
      } else {
        setError(null);
      }
      setFormData({
        ...formData,
        [name]: file,
      });
    } else if (!isNaN(parseInt(value))) {
      setFormData({
        ...formData,
        [name]: parseInt(value),
      });
    } else if (name == "color" || name == "size") {
      const array = value.split(",");
      setFormData({
        ...formData,
        [name]: array,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsLoading(true);
    setError(null);

    const data = new FormData();
    const formDataCopy = { ...formData };

    if (formData.image) {
      data.append("image", formData.image);
      formDataCopy.image = null;
    }
    data.append("data", JSON.stringify(formDataCopy));

    console.log("Form Data:", Object.fromEntries(data.entries()));

    try {
      const response = await fetch("/api/product", {
        method: "POST",
        body: data,
      });

      if (response.ok) {
        const result = await response.json();
        console.log(result);
        console.log(response);
        setIsFormOpen(false);
      } else {
        const errorResult = await response.json();
        console.error("Error submitting request:", errorResult.message);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      fetchProducts();
      setIsLoading(false);
    }
  };

  const handleOnToggleForm = () => {
    if (isFormOpen) {
      setIsFormOpen(false);
    } else {
      setIsFormOpen(true);
    }
  };

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col items-center justify-center">
      <title>Product Admin</title>
      <main className="flex-grow w-full py-10 px-2 md:px-10 lg:px-32">
        <div className="shadow-md overflow-hidden mx-auto p-5">
          <div
            className={`fixed top-1/2 left-0 transform -translate-y-1/2 z-10 bg-[#0B3B49] p-4 flex flex-col space-y-4 ${
              isOpen ? "w-32" : "w-16"
            }`}
          >
            <div className="flex items-center justify-between">
              <button
                className="text-[#FFECD1] hover:text-white"
                onClick={() => setIsOpen(!isOpen)}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16m-7 6h7"
                  ></path>
                </svg>
              </button>
              {isOpen && (
                <Link href="/">
                  <span className="self-center text-l font-semibold whitespace-nowrap text-[#FFECD1]">
                    ARTEM
                  </span>
                </Link>
              )}
            </div>
            {isOpen && (
              <div className="flex flex-col space-y-4">
                <Link href="/admin">
                  <span className="text-[#FFECD1] text-l hover:text-white">
                    History
                  </span>
                </Link>
                <Link href="/admin/order">
                  <span className="text-[#FFECD1] text-l hover:text-white">
                    Order
                  </span>
                </Link>
                <Link href="/admin/request">
                  <span className="text-[#FFECD1] text-l hover:text-white">
                    Request
                  </span>
                </Link>
                <Link href="/admin/product">
                  <span className="text-[#FFECD1] text-l hover:text-white">
                    Product
                  </span>
                </Link>
              </div>
            )}
          </div>
          <div className={`overflow-x-auto`}>
            <table className="min-w-full leading-normal rounded-lg border-separate border-spacing-y-4">
              <thead className="rounded-lg">
                <tr className="bg-[#0B3B49] text-[#FFECD1]">
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-l-lg">
                    Nama Produk
                  </th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">
                    Kategori
                  </th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">
                    Model
                  </th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold">
                    Harga
                  </th>
                  <th className="px-2 md:px-5 py-5 text-center text-lg font-semibold rounded-r-lg">
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className={`bg-[#FFECD1] transition-opacity duration-200`}
                  >
                    <td className="px-2 md:px-5 py-5 text-center text-sm underline cursor-pointer"
                      onClick={() => {
                        handleOnClickItem(product.id);
                      }}
                    >
                      {product.name}
                    </td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">
                      {product.category}
                    </td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">
                      {product.model}
                    </td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">
                      {product.price}
                    </td>
                    <td className="px-2 md:px-5 py-5 text-center text-sm">
                      <button className="bg-[#490b0b] hover:bg-red-400 text-[#FFECD1] border-none py-2 px-4 text-lg cursor-pointer rounded"
                        onClick={ () => handleOnDeleteItem(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                <tr
                  className={`bg-[#FFECD1] transition-opacity duration-200 ${
                    isLoading ? "" : "hidden"
                  }`}
                >
                  <td colSpan={5} className={`px-2 md:px-5 py-5 text-center`}>
                    Loading Items...
                  </td>
                </tr>
                <tr className={`bg-[#FFECD1] transition-opacity duration-200 `}>
                  <td colSpan={5} className={`px-2 md:px-5 py-5 text-center`}>
                    <button
                      onClick={handleOnToggleForm}
                      className={`
                      bg-[#0B3B49] text-[#FFECD1] border border-[#0B3B49] hover:bg-[#FFECD1] hover:text-[#0B3B49]
                      p-2 rounded-md ${isFormOpen ? "hidden" : ""}
                    `}
                    >
                      Add Product
                    </button>

                    <form
                      className={`space-y-4 text-left ${
                        isFormOpen ? "" : "hidden"
                      }`}
                      onSubmit={handleSubmit}
                    >
                      {error && <div className="text-red-500">{error}</div>}
                      <div>
                        <label
                          className="block text-sm font-medium mb-1 text-[#0B3B49]"
                          htmlFor="author"
                        >
                          Author Name
                        </label>
                        <input
                          className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                          type="text"
                          id="author"
                          name="author"
                          value={formData.author}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="flex md:flex-row flex-col gap-4">
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="name"
                          >
                            Product Name
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="category"
                          >
                            Category
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="text"
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="model"
                          >
                            Model
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="text"
                            id="model"
                            name="model"
                            value={formData.model}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          className="block text-sm font-medium mb-1 text-[#0B3B49]"
                          htmlFor="image"
                        >
                          Product Image
                        </label>
                        <input
                          className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                          type="file"
                          id="image"
                          name="image"
                          onChange={handleChange}
                        />
                      </div>
                      <div>
                        <label
                          className="block text-sm font-medium mb-1 text-[#0B3B49]"
                          htmlFor="description"
                        >
                          Product Description
                        </label>
                        <textarea
                          className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                          id="description"
                          name="description"
                          rows={4}
                          value={formData.description}
                          onChange={handleChange}
                        ></textarea>
                      </div>
                      <div className="flex md:flex-row flex-col gap-4">
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="price"
                          >
                            Price
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="number"
                            id="price"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="rating"
                          >
                            Rating
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="number"
                            id="rating"
                            name="rating"
                            value={formData.rating}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="quantity"
                          >
                            Quantity
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="number"
                            id="quantity"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                      <div className="flex md:flex-row flex-col gap-4">
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="color"
                          >
                            Color (e.g. &quot;red, green, blue&quot;)
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="text"
                            id="color"
                            name="color"
                            value={formData.color}
                            onChange={handleChange}
                          />
                        </div>
                        <div className="grow">
                          <label
                            className="block text-sm font-medium mb-1 text-[#0B3B49]"
                            htmlFor="size"
                          >
                            Size (e.g. &quot;S, M, L, XL&quot;)
                          </label>
                          <input
                            className="w-full px-3 py-2 bg-[#0B3B49] text-[#FFECD1] border border-[#FFECD1] rounded"
                            type="text"
                            id="size"
                            name="size"
                            value={formData.size}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                      <button
                        className="w-full bg-[#0B3B49] hover:bg-[#FFECD1] text-[#FFECD1] hover:text-[#0B3B49] border border-[#0B3B49] py-2 px-4 text-lg cursor-pointer rounded mt-4"
                        type="submit"
                        disabled={isLoading}
                      >
                        {isLoading ? "Loading..." : "Add"}
                      </button>
                    </form>

                    <button
                      className={`w-full bg-[#490b0b] hover:bg-red-400 text-[#FFECD1] border-none py-2 px-4 text-lg cursor-pointer rounded mt-4 ${isFormOpen? "" : "hidden"}`}
                      onClick={handleOnToggleForm}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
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
