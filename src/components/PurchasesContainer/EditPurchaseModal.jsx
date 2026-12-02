import React, { useEffect, useMemo, useState } from "react";
import {
  FiX,
  FiShoppingCart,
  FiPackage,
  FiPlus,
  FiTrash2,
  FiTruck,
  FiCalendar,
  FiFileText,
} from "react-icons/fi";
import useFetch from "../../hooks/useFetch";
import { getData } from "../../feature/Getdata/getData";
import toast from "react-hot-toast";

function EditPurchaseModal({ changeShow, purchase }) {
  const { data: productsData } = useFetch("products");
  const { data: suppliersData } = useFetch("suppliers");

  const products = Array.isArray(productsData) ? productsData : [];
  const suppliers = Array.isArray(suppliersData) ? suppliersData : [];

  const [supplierId, setSupplierId] = useState("");
  const [expectedDate, setExpectedDate] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);

  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(price) + " تومان";

  // بارگذاری اطلاعات خرید برای ویرایش
  useEffect(() => {
    if (!purchase) return;

    setSupplierId(String(purchase.supplierId ?? ""));
    setExpectedDate(
      purchase.expectedDate ? String(purchase.expectedDate).slice(0, 10) : "",
    );
    setShippingCost(Number(purchase.shippingCost) || 0);
    setDescription(purchase.description || "");

    const purchaseItems = Array.isArray(purchase.items) ? purchase.items : [];

    setItems(
      purchaseItems.map((item, index) => ({
        id: item.id ?? `item-${index}`,
        productId: String(item.productId ?? ""),
        quantity: Number(item.quantity) || 1,
        price: Number(item.unitPrice ?? item.price) || 0,
      })),
    );
  }, [purchase]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + (Number(item.quantity) || 0) * (Number(item.price) || 0),
        0,
      ),
    [items],
  );

  const total = subtotal + (Number(shippingCost) || 0);

  const updateItem = (id, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const addItem = () => {
    setItems((previous) => [
      ...previous,
      {
        id: `new-${Date.now()}-${Math.random()}`,
        productId: "",
        quantity: 1,
        price: 0,
      },
    ]);
  };

  const removeItem = (id) => {
    setItems((previous) => previous.filter((item) => item.id !== id));
  };

  const handleProductChange = (itemId, productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    setItems((previous) =>
      previous.map((item) =>
        item.id === itemId
          ? {
              ...item,
              productId,
              price: product ? Number(product.price) || 0 : 0,
            }
          : item,
      ),
    );
  };

  const saveChanges = async () => {
    if (!purchase?.id) {
      toast.error("اطلاعات سفارش برای ویرایش موجود نیست.");
      return;
    }

    if (!supplierId) {
      toast.error("تأمین‌کننده را انتخاب کنید.");
      return;
    }

    if (items.length === 0) {
      toast.error("حداقل یک محصول به سفارش اضافه کنید.");
      return;
    }

    const validItems = items.every(
      (item) =>
        item.productId &&
        Number.isInteger(Number(item.quantity)) &&
        Number(item.quantity) > 0 &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0,
    );

    if (!validItems) {
      toast.error("محصول، تعداد و قیمت هر ردیف را بررسی کنید.");
      return;
    }

    const selectedSupplier = suppliers.find(
      (item) => String(item.id) === String(supplierId),
    );

    if (!selectedSupplier) {
      toast.error("تأمین‌کننده انتخاب‌شده معتبر نیست.");
      return;
    }

    const payload = {
      supplierId,
      supplierName: selectedSupplier.name,
      expectedDate: expectedDate || null,
      shippingCost: Number(shippingCost) || 0,
      description: description.trim(),
      items: items.map((item) => {
        const product = products.find(
          (entry) => String(entry.id) === String(item.productId),
        );

        return {
          productId: product.id,
          productName: product.name,
          quantity: Number(item.quantity),
          unitPrice: Number(item.price),
        };
      }),
    };

    try {
      setSaving(true);

      await getData(`purchases/${purchase.id}`, "PATCH", payload);

      toast.success("تغییرات سفارش ذخیره شد.");
      changeShow();
    } catch (error) {
      toast.error(error.message || "ذخیره تغییرات انجام نشد.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4"
    >
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <FiShoppingCart size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                ویرایش سفارش خرید
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                تغییر اطلاعات سفارش ثبت‌شده
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={changeShow}
            className="cursor-pointer rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <FiX size={22} />
          </button>
        </header>

        <main className="flex-1 space-y-6 overflow-y-auto p-6">
          <section>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <FiTruck className="text-green-600" size={18} />
              اطلاعات سفارش
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  تأمین‌کننده
                </label>
                <select
                  value={supplierId}
                  onChange={(event) => setSupplierId(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 outline-none focus:border-green-500"
                >
                  <option value="">انتخاب تأمین‌کننده</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={String(supplier.id)}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-600">
                  تاریخ مورد انتظار دریافت
                </label>
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(event) => setExpectedDate(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-500"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-bold text-gray-800">
                <FiPackage className="text-green-600" size={18} />
                محصولات سفارش
              </h3>

              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
              >
                <FiPlus size={17} />
                افزودن محصول
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[650px] text-right text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">محصول</th>
                    <th className="px-4 py-3 font-medium">تعداد</th>
                    <th className="px-4 py-3 font-medium">قیمت واحد (تومان)</th>
                    <th className="px-4 py-3 font-medium">جمع ردیف</th>
                    <th className="px-4 py-3 font-medium">حذف</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <select
                          value={item.productId}
                          onChange={(event) =>
                            handleProductChange(item.id, event.target.value)
                          }
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-green-500"
                        >
                          <option value="">انتخاب محصول</option>
                          {products.map((product) => (
                            <option key={product.id} value={String(product.id)}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(item.id, "quantity", event.target.value)
                          }
                          className="w-24 rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-green-500"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={(event) =>
                            updateItem(item.id, "price", event.target.value)
                          }
                          className="w-36 rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-green-500"
                        />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-800">
                        {formatPrice(
                          (Number(item.quantity) || 0) *
                            (Number(item.price) || 0),
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          title="حذف محصول"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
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
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        محصولی به سفارش اضافه نشده است.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-600">
                هزینه ارسال (تومان)
              </label>
              <input
                type="number"
                min="0"
                value={shippingCost}
                onChange={(event) => setShippingCost(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
                <FiFileText className="text-green-600" size={18} />
                توضیحات سفارش
              </h3>
              <textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="توضیحات مربوط به سفارش..."
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-500"
              />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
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

            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="font-bold text-gray-700">مبلغ کل سفارش</span>
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(total)}
              </span>
            </div>
          </section>
        </main>

        <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={changeShow}
            disabled={saving}
            className="cursor-pointer rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={saveChanges}
            disabled={saving}
            className="cursor-pointer flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiShoppingCart size={17} />
            {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>
        </footer>
      </div>
    </div>
  );
}

export default EditPurchaseModal;
