import React, { useEffect } from "react";
import { useState } from "react";
import {
  FiX,
  FiShoppingCart,
  FiPackage,
  FiPlus,
  FiTrash2,
  FiTruck,
  FiCreditCard,
  FiCalendar,
  FiFileText,
} from "react-icons/fi";
import useFetch from "../../hooks/useFetch";
import { getData } from "../../feature/Getdata/getData";
import toast from "react-hot-toast";
import { FaAngleDown } from "react-icons/fa6";
function RegisterPurchaseModal({ changeShow, supplier, selectSup }) {
  console.log(selectSup);

  const { data, loading, error } = useFetch("products");
  const { data: suppliers } = useFetch("suppliers");
  const [items, setItems] = useState([]);

  const [selectedSupplier, setSelectedSupplier] = useState("دیفالت");
  useEffect(() => {
    if (selectedSupplier !== "دیفالت") {
      setName(selectedSupplier);
      getSuppliser(selectedSupplier);
    }
  }, [selectedSupplier]);

  const [open, setOpen] = useState(false);

  const [shippingCost, setShippingCost] = useState(150000);
  const [paidAmount, setPaidAmount] = useState(2000000);
  const [expectedDate, setExpectedDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [description, setDescription] = useState("");
  const [name, setName] = useState(supplier?.name);
  const [idSup, setIdSup] = useState(supplier?.id);
  const [code, setcode] = useState(supplier?.code);

  const getSuppliser = (name) => {
    let x = suppliers.find((e) => e.name === name);
    if (x) {
      setcode(x.code);
    }
  };

  const products = [];
  data.map((e) => {
    products.push(e.name);
  });
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  const total = subtotal + Number(shippingCost || 0);
  const remaining = total - Number(paidAmount || 0);

  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(price) + " تومان";

  const updateItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Date.now(),
        product: "",
        quantity: 1,
        price: 0,
      },
    ]);
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };
  const purchaseData = {
    supplierId: idSup,
    supplierName: name,

    date: new Date().toISOString(),
    orderDate: new Date().toISOString(),
    expectedDate: expectedDate || null,

    items: items.map((item) => {
      const product = data.find((product) => product.name === item.product);
      if (!product) return null;
      return {
        productId: product.id,
        productName: product.name,
        quantity: Number(item.quantity),
        unitPrice: Number(item.price),
      };
    }),

    shippingCost: Number(shippingCost) || 0,
    paidAmount: Number(paidAmount) || 0,
    paymentMethod: paymentMethod || "نقدی",
    description: description || "",
  };
  const sendPurchase = async () => {
    const result = await getData("purchases", "POST", purchaseData);
    if (
      result.message ===
      "سفارش خرید ثبت شد؛ برای افزایش موجودی آن را دریافت کن."
    ) {
      toast.success("سفارش خرید ثبت شد؛ برای افزایش موجودی آن را دریافت کن.");
    } else {
      toast.error("مشکلی پیش امده است");
    }
    changeShow();
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4"
    >
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <FiShoppingCart size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                ثبت سفارش خرید
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                ثبت محصولات خریداری‌شده از تأمین‌کننده
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              changeShow();
            }}
            className="cursor-pointer rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Supplier info */}
          <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <FiTruck className="text-green-600" size={18} />
              اطلاعات تأمین‌کننده
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-1 text-xs text-gray-500">نام تأمین‌کننده</p>
                <p className="font-semibold text-gray-800">{name}</p>
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-500">کد تأمین‌کننده</p>
                <p className="font-medium text-gray-700">{code}</p>
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-500">شماره سفارش</p>
                <p className="font-medium text-gray-700">
                  پس از ثبت تولید می‌شود
                </p>
              </div>
            </div>
          </section>

          {/* suppliser information */}
          {selectSup ? (
            <div className="relative w-1/2">
              <button
                type="button"
                onClick={() => setOpen(!open)}
                className="cursor-pointer flex w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm transition hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <span>
                  {selectedSupplier === "دیفالت"
                    ? "انتخاب تأمین‌کننده"
                    : selectedSupplier}
                </span>
                <FaAngleDown className="text-gray-400" />
              </button>

              {open && (
                <div
                  className="absolute z-50 mt-2 w-full overflow-hidden
      rounded-lg border border-gray-200 bg-white shadow-lg"
                >
                  <div
                    className="max-h-40 overflow-y-auto p-1
        [scrollbar-width:thin]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSupplier("دیفالت");
                        setOpen(false);
                      }}
                      className="w-full rounded-md px-3 py-2 text-right
          text-sm text-gray-600 hover:bg-gray-50"
                    >
                      انتخاب تأمین‌کننده
                    </button>

                    {suppliers.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => {
                          setSelectedSupplier(e.name);
                          setIdSup(e.id);
                          setOpen(false);
                        }}
                        className={`w-full truncate rounded-md px-3 py-2
              text-right text-sm transition
              ${
                selectedSupplier === e.name
                  ? "bg-green-50 text-green-700"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
                      >
                        {e.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* <section>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <FiCalendar className="text-green-600" size={18} />
              اطلاعات فروشنده
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  انتخاب فروشنده
                </label>
                <select
                  defaultValue={"دیفالت"}
                  className="w-1/2 rounded-lg border border-gray-200
    bg-white px-3 py-2 text-sm text-gray-700
    outline-none transition
    hover:border-gray-300
    focus:border-green-500 focus:ring-2
    focus:ring-green-500/20 "
                >
                  <option value="انتخاب تامین کننده">دیفالت</option>
                  {suppliers.map((e) => (
                    <option value={e.name}>{e.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </section> */}

          {/* Order information */}
          <section>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <FiCalendar className="text-green-600" size={18} />
              اطلاعات سفارش
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  تاریخ سفارش
                </label>
                <input
                  type="date"
                  defaultValue="2026-11-29"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  تاریخ مورد انتظار دریافت
                </label>
                <input
                  value={expectedDate}
                  onChange={(e) => {
                    setExpectedDate(e.target.value);
                  }}
                  type="date"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>
          </section>

          {/* Products */}
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-bold text-gray-800">
                <FiPackage className="text-green-600" size={18} />
                محصولات سفارش
              </h3>

              <button
                type="button"
                onClick={addItem}
                className="cursor-pointer flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 transition hover:bg-green-100"
              >
                <FiPlus size={17} />
                افزودن محصول
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[700px] text-right text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">محصول</th>
                    <th className="px-4 py-3 font-medium">تعداد</th>
                    <th className="px-4 py-3 font-medium">قیمت واحد (تومان)</th>
                    <th className="px-4 py-3 font-medium">جمع ردیف</th>
                    <th className="px-4 py-3 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3">
                        <select
                          value={item.product}
                          onChange={(e) => {
                            const selectedProduct = data.find(
                              (product) => product.name === e.target.value,
                            );

                            setItems((prev) =>
                              prev.map((currentItem) =>
                                currentItem.id === item.id
                                  ? {
                                      ...currentItem,
                                      product: e.target.value,
                                      price: selectedProduct?.price ?? 100,
                                    }
                                  : currentItem,
                              ),
                            );
                          }}
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-green-500"
                        >
                          <option value="">انتخاب محصول</option>
                          {products.map((product) => (
                            <option key={product.id} value={product}>
                              {product}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(
                              item.id,
                              "quantity",
                              Math.max(1, Number(e.target.value) || 1),
                            )
                          }
                          className="w-20 rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-green-500"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={(e) =>
                            updateItem(
                              item.id,
                              "price",
                              Math.max(0, Number(e.target.value) || 0),
                            )
                          }
                          className="w-36 rounded-lg border border-green-900 px-3 py-2 outline-none focus:border-green-500"
                        />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-800">
                        {formatPrice(item.quantity * item.price)}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="cursor-pointer rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                          title="حذف محصول"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Payment and notes */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-bold text-gray-800">
                <FiCreditCard className="text-green-600" size={18} />
                اطلاعات پرداخت
              </h3>

              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  هزینه ارسال (تومان)
                </label>
                <input
                  type="number"
                  min="0"
                  value={shippingCost}
                  onChange={(e) => setShippingCost(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  مبلغ پرداخت اولیه (تومان)
                </label>
                <input
                  type="number"
                  min="0"
                  max={total}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  روش پرداخت
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value);
                  }}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 outline-none focus:border-green-500"
                >
                  <option>نقدی</option>
                  <option>کارت به کارت</option>
                  <option>انتقال بانکی</option>
                  <option>چک</option>
                </select>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-bold text-gray-800">
                <FiFileText className="text-green-600" size={18} />
                توضیحات سفارش
              </h3>

              <textarea
                rows={5}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                }}
                placeholder="توضیحات یا نکات مربوط به این سفارش..."
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-gray-500">جمع محصولات</span>
                  <span className="font-medium text-gray-800">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-gray-500">هزینه ارسال</span>
                  <span className="font-medium text-gray-800">
                    {formatPrice(Number(shippingCost) || 0)}
                  </span>
                </div>

                <div className="mb-3 flex items-center justify-between border-t border-gray-200 pt-3 text-sm">
                  <span className="font-bold text-gray-700">مبلغ کل سفارش</span>
                  <span className="text-lg font-bold text-gray-900">
                    {formatPrice(total)}
                  </span>
                </div>

                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-green-700">پرداخت‌شده</span>
                  <span className="font-semibold text-green-700">
                    {formatPrice(Number(paidAmount) || 0)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-orange-600">مانده حساب</span>
                  <span className="font-semibold text-orange-600">
                    {formatPrice(remaining)}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <p className="text-xs text-gray-500">
            پس از ثبت سفارش، برای افزایش موجودی باید آن را دریافت کنید.
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => {
                changeShow();
              }}
              type="button"
              className="cursor-pointer rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              انصراف
            </button>

            <button
              onClick={() => {
                sendPurchase();
              }}
              type="button"
              className="cursor-pointer flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
            >
              <FiShoppingCart size={17} />
              ثبت سفارش خرید
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPurchaseModal;
