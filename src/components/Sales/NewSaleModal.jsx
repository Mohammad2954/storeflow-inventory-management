import React, { useMemo, useState } from "react";
import {
  FiX,
  FiShoppingCart,
  FiUser,
  FiPackage,
  FiPlus,
  FiMinus,
  FiTrash2,
  FiCreditCard,
  FiCheck,
  FiSearch,
  FiFileText,
  FiAlertCircle,
} from "react-icons/fi";

// داده‌های تستی مشتریان
const TEST_CUSTOMERS = [
  { id: 1, code: "CUS-001", name: "علی رضایی", phone: "09123456789" },
  { id: 2, code: "CUS-002", name: "سارا محمدی", phone: "09121112233" },
  { id: 3, code: "CUS-003", name: "محمد کریمی", phone: "09123334455" },
];

// داده‌های تستی محصولات
const TEST_PRODUCTS = [
  {
    id: 1,
    name: "قهوه اسپرسو",
    sku: "CF-001",
    price: 450000,
    stock: 24,
    image: "☕",
  },
  {
    id: 2,
    name: "ماگ سرامیکی",
    sku: "HM-001",
    price: 280000,
    stock: 12,
    image: "🥤",
  },
  {
    id: 3,
    name: "چای سبز",
    sku: "FD-001",
    price: 195000,
    stock: 8,
    image: "🍵",
  },
  {
    id: 4,
    name: "قهوه ترک",
    sku: "CF-002",
    price: 320000,
    stock: 15,
    image: "🫘",
  },
];

const formatPrice = (value) => new Intl.NumberFormat("fa-IR").format(value);

const PAYMENT_METHODS = [
  { value: "cash", label: "نقدی" },
  { value: "card", label: "کارت‌خوان" },
  { value: "transfer", label: "انتقال بانکی" },
];

function NewSaleModal({ onClose, onSubmit }) {
  const [customerId, setCustomerId] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discount, setDiscount] = useState("0");
  const [paidAmount, setPaidAmount] = useState(null);
  const [search, setSearch] = useState("");
  const [showProducts, setShowProducts] = useState(false);
  const [items, setItems] = useState([
    { ...TEST_PRODUCTS[0], quantity: 1 },
    { ...TEST_PRODUCTS[1], quantity: 2 },
    { ...TEST_PRODUCTS[2], quantity: 1 },
  ]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [createdSale, setCreatedSale] = useState(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const discountPercent = Math.min(100, Math.max(0, Number(discount) || 0));

  const discountAmount = Math.round((subtotal * discountPercent) / 100);

  const total = subtotal - discountAmount;

  const actualPaid =
    paidAmount === null
      ? total
      : Math.min(total, Math.max(0, Number(paidAmount) || 0));

  const remaining = total - actualPaid;

  const paymentStatus =
    remaining === 0
      ? "پرداخت‌شده"
      : actualPaid > 0
        ? "پرداخت ناقص"
        : "پرداخت‌نشده";

  const filteredProducts = TEST_PRODUCTS.filter(
    (product) =>
      `${product.name} ${product.sku}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      !items.some((item) => item.id === product.id),
  );

  const addProduct = (product) => {
    if (product.stock <= 0) {
      setError("موجودی این محصول به پایان رسیده است.");
      return;
    }

    setItems((prev) => [...prev, { ...product, quantity: 1 }]);
    setError("");
    setSearch("");
    setShowProducts(false);
  };

  const updateQuantity = (productId, change) => {
    setError("");

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;

        const nextQuantity = item.quantity + change;

        if (nextQuantity < 1) return item;

        if (nextQuantity > item.stock) {
          setError(
            `موجودی ${item.name} فقط ${formatPrice(item.stock)} عدد است.`,
          );
          return item;
        }

        return { ...item, quantity: nextQuantity };
      }),
    );
  };

  const removeProduct = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("حداقل یک محصول به فاکتور اضافه کنید.");
      return;
    }

    const invalidItem = items.find(
      (item) => item.quantity < 1 || item.quantity > item.stock,
    );

    if (invalidItem) {
      setError(`موجودی محصول ${invalidItem.name} کافی نیست.`);
      return;
    }

    if (paidAmount !== null) {
      const enteredPaid = Number(paidAmount);

      if (
        !Number.isFinite(enteredPaid) ||
        enteredPaid < 0 ||
        enteredPaid > total
      ) {
        setError("مبلغ پرداختی باید بین صفر و مبلغ نهایی فاکتور باشد.");
        return;
      }
    }

    const customer =
      TEST_CUSTOMERS.find((item) => String(item.id) === customerId) || null;

    const sale = {
      id: Date.now(),
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      customer,
      items: items.map((item) => ({
        productId: item.id,
        productName: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity,
      })),
      subtotal,
      discountPercent,
      discountAmount,
      totalAmount: total,
      paidAmount: actualPaid,
      remainingAmount: remaining,
      paymentMethod,
      paymentStatus,
      status: "تکمیل‌شده",
    };

    // در صورت اتصال بک‌اند، اطلاعات به والد ارسال می‌شود.
    if (onSubmit) {
      onSubmit(sale);
    }

    setCreatedSale(sale);
    setSuccess(true);
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[3px] sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-sale-title"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 shadow-2xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <FiShoppingCart size={23} />
            </div>

            <div>
              <h2
                id="new-sale-title"
                className="text-lg font-bold text-gray-900 sm:text-xl"
              >
                ثبت فروش جدید
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                ایجاد فاکتور و ثبت اطلاعات پرداخت
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="rounded-xl p-2.5 text-gray-500 transition hover:bg-red-50 hover:text-red-500"
          >
            <FiX size={22} />
          </button>
        </header>

        {success ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10">
            <div className="mx-auto max-w-lg rounded-2xl border border-green-100 bg-white p-6 text-center sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                <FiCheck size={32} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                فاکتور آزمایشی ثبت شد
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                شماره فاکتور: {createdSale?.invoiceNumber}
              </p>

              <p className="mt-6 text-sm text-gray-600">مبلغ نهایی</p>
              <p className="mt-1 text-2xl font-extrabold text-green-600">
                {formatPrice(createdSale?.totalAmount || 0)}
                <span className="mr-2 text-sm font-normal">تومان</span>
              </p>

              <p className="mt-3 text-sm text-gray-500">
                وضعیت: {createdSale?.paymentStatus}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-7 w-full rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
              >
                بستن
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              {/* Customer */}
              <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <FiUser className="text-green-600" size={19} />
                  <h3 className="font-bold text-gray-800">اطلاعات مشتری</h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label
                      htmlFor="sale-customer"
                      className="mb-2 block text-sm text-gray-600"
                    >
                      انتخاب مشتری
                    </label>

                    <select
                      id="sale-customer"
                      value={customerId}
                      onChange={(event) => setCustomerId(event.target.value)}
                      className={inputClass}
                    >
                      {TEST_CUSTOMERS.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} ({customer.code})
                        </option>
                      ))}

                      <option value="guest">مشتری متفرقه</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() =>
                        setError(
                          "ثبت مشتری جدید در نسخه فعلی آزمایشی نیست؛ از فهرست مشتریان انتخاب کنید.",
                        )
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100 sm:w-auto"
                    >
                      <FiPlus size={17} />
                      مشتری جدید
                    </button>
                  </div>
                </div>
              </section>

              {/* Products */}
              <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 sm:px-5">
                  <div className="flex items-center gap-2">
                    <FiPackage className="text-green-600" size={19} />
                    <h3 className="font-bold text-gray-800">محصولات فاکتور</h3>
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                      {formatPrice(items.length)} محصول
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowProducts((prev) => !prev)}
                    className="flex items-center gap-2 rounded-xl bg-green-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    {showProducts ? <FiX size={16} /> : <FiPlus size={16} />}
                    افزودن محصول
                  </button>
                </div>

                {showProducts && (
                  <div className="border-b border-gray-100 bg-gray-50 p-4">
                    <div className="relative">
                      <FiSearch
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                        size={18}
                      />
                      <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="جست‌وجوی نام یا کد محصول..."
                        className={`${inputClass} pr-10`}
                      />
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {filteredProducts.map((product) => (
                        <button
                          type="button"
                          key={product.id}
                          onClick={() => addProduct(product)}
                          disabled={product.stock <= 0}
                          className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 text-right transition hover:border-green-300 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xl">
                              {product.image}
                            </span>

                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-gray-800">
                                {product.name}
                              </span>
                              <span className="mt-1 block text-xs text-gray-500">
                                موجودی: {formatPrice(product.stock)}
                              </span>
                            </span>
                          </span>

                          <span className="shrink-0 text-left text-sm font-bold text-green-700">
                            {formatPrice(product.price)}
                          </span>
                        </button>
                      ))}

                      {filteredProducts.length === 0 && (
                        <p className="py-4 text-center text-sm text-gray-500 sm:col-span-2">
                          محصول جدیدی برای افزودن پیدا نشد.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Desktop table */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[690px] text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500">
                      <tr>
                        <th className="px-5 py-3 text-right font-medium">
                          محصول
                        </th>
                        <th className="px-3 py-3 text-center font-medium">
                          قیمت واحد
                        </th>
                        <th className="px-3 py-3 text-center font-medium">
                          تعداد
                        </th>
                        <th className="px-3 py-3 text-center font-medium">
                          مبلغ کل
                        </th>
                        <th className="px-4 py-3 text-center font-medium">
                          عملیات
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-2xl">
                                {item.image}
                              </span>
                              <span>
                                <span className="block font-semibold text-gray-800">
                                  {item.name}
                                </span>
                                <span className="mt-1 block text-xs text-gray-400">
                                  {item.sku} · موجودی: {formatPrice(item.stock)}
                                </span>
                              </span>
                            </div>
                          </td>

                          <td className="px-3 py-4 text-center text-gray-700">
                            {formatPrice(item.price)}
                          </td>

                          <td className="px-3 py-4">
                            <div className="mx-auto flex w-fit items-center gap-3 rounded-lg border border-gray-200 p-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                disabled={item.quantity <= 1}
                                aria-label="کاهش تعداد"
                                className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                              >
                                <FiMinus size={15} />
                              </button>

                              <span className="min-w-5 text-center font-semibold text-gray-800">
                                {formatPrice(item.quantity)}
                              </span>

                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                disabled={item.quantity >= item.stock}
                                aria-label="افزایش تعداد"
                                className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                              >
                                <FiPlus size={15} />
                              </button>
                            </div>
                          </td>

                          <td className="px-3 py-4 text-center font-bold text-gray-800">
                            {formatPrice(item.price * item.quantity)}
                          </td>

                          <td className="px-4 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => removeProduct(item.id)}
                              aria-label={`حذف ${item.name}`}
                              className="rounded-lg bg-red-50 p-2.5 text-red-500 transition hover:bg-red-100"
                            >
                              <FiTrash2 size={17} />
                            </button>
                          </td>
                        </tr>
                      ))}

                      {items.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-10 text-center text-gray-400"
                          >
                            هنوز محصولی به فاکتور اضافه نشده است.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile product cards */}
                <div className="space-y-3 p-3 sm:hidden">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-gray-100 p-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-2xl">
                          {item.image}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                {item.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {item.sku}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeProduct(item.id)}
                              aria-label={`حذف ${item.name}`}
                              className="rounded-lg bg-red-50 p-2 text-red-500"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                disabled={item.quantity <= 1}
                                className="p-1 text-gray-500 disabled:opacity-30"
                              >
                                <FiMinus size={14} />
                              </button>

                              <span className="min-w-5 text-center text-sm">
                                {formatPrice(item.quantity)}
                              </span>

                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                disabled={item.quantity >= item.stock}
                                className="p-1 text-gray-500 disabled:opacity-30"
                              >
                                <FiPlus size={14} />
                              </button>
                            </div>

                            <div className="text-left">
                              <p className="text-xs text-gray-400">مبلغ کل</p>
                              <p className="mt-1 text-sm font-bold text-gray-800">
                                {formatPrice(item.price * item.quantity)}
                                <span className="mr-1 text-xs font-normal text-gray-500">
                                  تومان
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {items.length === 0 && (
                    <p className="py-5 text-center text-sm text-gray-400">
                      محصولی در فاکتور وجود ندارد.
                    </p>
                  )}
                </div>
              </section>

              {/* Payment and invoice summary */}
              <div className="grid gap-5 lg:grid-cols-2">
                <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <div className="mb-5 flex items-center gap-2">
                    <FiCreditCard className="text-green-600" size={19} />
                    <h3 className="font-bold text-gray-800">اطلاعات پرداخت</h3>
                  </div>

                  <label className="mb-2 block text-sm text-gray-600">
                    روش پرداخت
                  </label>

                  <div className="grid grid-cols-3 gap-2">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method.value}
                        type="button"
                        onClick={() => setPaymentMethod(method.value)}
                        className={`rounded-xl border px-2 py-3 text-xs font-semibold transition sm:text-sm ${
                          paymentMethod === method.value
                            ? "border-green-500 bg-green-50 text-green-700 ring-1 ring-green-100"
                            : "border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="sale-paid"
                      className="mb-2 block text-sm text-gray-600"
                    >
                      مبلغ پرداخت‌شده (تومان)
                    </label>

                    <input
                      id="sale-paid"
                      type="number"
                      min="0"
                      max={total}
                      value={paidAmount === null ? total : paidAmount}
                      onChange={(event) => setPaidAmount(event.target.value)}
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setPaidAmount(null)}
                      className="mt-2 text-xs font-medium text-green-700 hover:text-green-800"
                    >
                      پرداخت کامل مبلغ فاکتور
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-3 text-sm">
                    <span className="text-gray-600">وضعیت پرداخت</span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        remaining === 0
                          ? "bg-green-100 text-green-700"
                          : actualPaid > 0
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-50 text-red-600"
                      }`}
                    >
                      {paymentStatus}
                    </span>
                  </div>
                </section>

                <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <div className="mb-5 flex items-center gap-2">
                    <FiFileText className="text-green-600" size={19} />
                    <h3 className="font-bold text-gray-800">خلاصه فاکتور</h3>
                  </div>

                  <div className="space-y-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">جمع کل اقلام</span>
                      <span className="font-semibold text-gray-800">
                        {formatPrice(subtotal)} تومان
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="sale-discount" className="text-gray-500">
                        تخفیف فاکتور
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          id="sale-discount"
                          type="number"
                          min="0"
                          max="100"
                          value={discount}
                          onChange={(event) => setDiscount(event.target.value)}
                          className="w-20 rounded-lg border border-gray-200 px-2 py-2 text-center outline-none focus:border-green-500"
                        />
                        <span className="text-gray-500">٪</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">مبلغ تخفیف</span>
                      <span className="font-medium text-red-500">
                        − {formatPrice(discountAmount)} تومان
                      </span>
                    </div>

                    <div className="border-t border-dashed border-gray-200 pt-4">
                      <div className="flex items-center justify-between gap-3 rounded-xl bg-green-50 p-3">
                        <span className="font-bold text-gray-800">
                          مبلغ نهایی
                        </span>
                        <span className="text-left text-lg font-extrabold text-green-700">
                          {formatPrice(total)}
                          <span className="mr-1 text-xs font-normal">
                            تومان
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">مبلغ پرداخت‌نشده</span>
                      <span
                        className={`font-bold ${
                          remaining > 0 ? "text-amber-600" : "text-green-700"
                        }`}
                      >
                        {formatPrice(remaining)} تومان
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
                >
                  <FiAlertCircle className="mt-0.5 shrink-0" size={18} />
                  <p>{error}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                <FiX size={17} />
                انصراف
              </button>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-300"
              >
                <FiCheck size={18} />
                ثبت فروش · {formatPrice(total)} تومان
              </button>
            </footer>
          </form>
        )}
      </section>
    </div>
  );
}

export default NewSaleModal;
