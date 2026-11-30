import React, { useEffect, useMemo, useState } from "react";
import {
  FiX,
  FiPackage,
  FiFileText,
  FiCalendar,
  FiTruck,
  FiCheckCircle,
  FiShoppingCart,
  FiMessageCircle,
  FiClock,
  FiAlertCircle,
  FiMinus,
  FiPlus,
  FiLoader,
} from "react-icons/fi";

const API_URL = "http://localhost:3002/api";

function ReceivePurchaseModal({ close, infoPurchase, onReceived }) {
  const [items, setItems] = useState([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const purchaseItems = infoPurchase?.items ?? [];

    setItems(
      purchaseItems.map((item, index) => {
        const orderedQuantity = Math.max(0, Number(item.quantity ?? 0));

        // تعداد دریافت‌شده قبلی که از API آمده است
        const previouslyReceived = Math.min(
          orderedQuantity,
          Math.max(0, Number(item.receivedQuantity ?? item.received ?? 0)),
        );

        return {
          ...item,
          rowId: item.productId ?? item.id ?? index,
          orderedQuantity,
          previouslyReceived,
          newReceived: 0,
        };
      }),
    );

    setNote("");
    setError("");
    setSuccess("");
    setLoading(false);
  }, [infoPurchase]);

  const formatNumber = (value) => Number(value || 0).toLocaleString("fa-IR");

  const formatPrice = (value) => `${formatNumber(value)} تومان`;

  // تغییر تعداد جدیدی که در این نوبت دریافت می‌شود
  const handleReceivedChange = (rowId, value) => {
    const parsedValue = Number(value);

    if (!Number.isFinite(parsedValue)) return;

    setItems((previousItems) =>
      previousItems.map((item) => {
        if (item.rowId !== rowId) return item;

        const remainingBeforeThisReceipt = Math.max(
          0,
          item.orderedQuantity - item.previouslyReceived,
        );

        return {
          ...item,
          newReceived: Math.min(
            remainingBeforeThisReceipt,
            Math.max(0, Math.floor(parsedValue)),
          ),
        };
      }),
    );

    setError("");
    setSuccess("");
  };

  const summary = useMemo(() => {
    const orderedCount = items.reduce(
      (sum, item) => sum + item.orderedQuantity,
      0,
    );

    const previouslyReceivedCount = items.reduce(
      (sum, item) => sum + item.previouslyReceived,
      0,
    );

    const newReceivedCount = items.reduce(
      (sum, item) => sum + item.newReceived,
      0,
    );

    const receivedAfterSubmission = previouslyReceivedCount + newReceivedCount;

    const remainingCount = Math.max(0, orderedCount - receivedAfterSubmission);

    const totalAmount = items.reduce((sum, item) => {
      const unitPrice = Number(item.unitPrice ?? item.price ?? 0);

      return sum + Number(item.totalPrice ?? item.orderedQuantity * unitPrice);
    }, 0);

    const newReceivedAmount = items.reduce((sum, item) => {
      const unitPrice = Number(item.unitPrice ?? item.price ?? 0);

      return sum + item.newReceived * unitPrice;
    }, 0);

    const allReceived =
      items.length > 0 &&
      items.every(
        (item) =>
          item.previouslyReceived + item.newReceived >= item.orderedQuantity,
      );

    const hasNewReceipt = items.some((item) => item.newReceived > 0);

    const progress = orderedCount
      ? Math.min(100, (receivedAfterSubmission / orderedCount) * 100)
      : 0;

    return {
      orderedCount,
      previouslyReceivedCount,
      newReceivedCount,
      receivedAfterSubmission,
      remainingCount,
      totalAmount,
      newReceivedAmount,
      allReceived,
      hasNewReceipt,
      progress,
    };
  }, [items]);

  if (!infoPurchase) return null;

  const getItemStatus = (item) => {
    const totalReceived = item.previouslyReceived + item.newReceived;

    if (totalReceived === 0) {
      return {
        label: "دریافت نشده",
        className: "bg-gray-100 text-gray-600",
      };
    }

    if (totalReceived >= item.orderedQuantity) {
      return {
        label: "تکمیل‌شده",
        className: "bg-green-100 text-green-700",
      };
    }

    return {
      label: "دریافت ناقص",
      className: "bg-amber-100 text-amber-700",
    };
  };

  const handleConfirm = async () => {
    if (loading || !summary.hasNewReceipt) return;

    setLoading(true);
    setError("");
    setSuccess("");

    const payload = {
      items: items
        .filter((item) => item.newReceived > 0)
        .map((item) => ({
          productId: item.productId,
          receivedQuantity: item.newReceived,
        })),
      note,
    };

    try {
      const response = await fetch(
        `${API_URL}/purchases/${infoPurchase.id}/receive`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "ثبت دریافت سفارش ناموفق بود.");
      }

      setSuccess(result.message || "دریافت این مرحله با موفقیت ثبت شد.");

      // پس از ثبت موفق، داده‌های خرید و موجودی را در والد به‌روز کن.
      if (typeof onReceived === "function") {
        await onReceived(result);
      }
    } catch (err) {
      setError(err.message || "خطا در ارتباط با سرور.");
    } finally {
      setLoading(false);
    }
  };

  const purchaseStatus = summary.allReceived
    ? "تکمیل‌شده"
    : summary.receivedAfterSubmission > 0
      ? "دریافت ناقص"
      : "در انتظار دریافت";

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          close?.();
        }
      }}
    >
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <FiTruck size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                دریافت سفارش خرید
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {infoPurchase.orderNumber || "بدون شماره سفارش"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={close}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
            aria-label="بستن"
          >
            <FiX size={22} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
          {/* اطلاعات سفارش */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
              <FiTruck className="mt-1 text-green-600" size={20} />
              <div>
                <p className="text-xs text-gray-500">تأمین‌کننده</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {infoPurchase.supplierName || "نامشخص"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
              <FiCalendar className="mt-1 text-green-600" size={20} />
              <div>
                <p className="text-xs text-gray-500">تاریخ سفارش</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {infoPurchase.orderDate || infoPurchase.date || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
              <FiFileText className="mt-1 text-green-600" size={20} />
              <div>
                <p className="text-xs text-gray-500">وضعیت سفارش</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {purchaseStatus}
                </p>
              </div>
            </div>
          </div>

          {/* خلاصه پویا */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">تعداد سفارش</p>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {formatNumber(summary.orderedCount)}
              </p>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50 p-4">
              <p className="text-sm text-green-700">دریافت‌شده قبلی</p>
              <p className="mt-3 text-2xl font-bold text-green-700">
                {formatNumber(summary.previouslyReceivedCount)}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-blue-700">دریافت این مرحله</p>
              <p className="mt-3 text-2xl font-bold text-blue-700">
                {formatNumber(summary.newReceivedCount)}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-700">باقی‌مانده</p>
              <p className="mt-3 text-2xl font-bold text-amber-700">
                {formatNumber(summary.remainingCount)}
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="rounded-xl border border-gray-200 p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-bold text-gray-800">پیشرفت کل سفارش</h3>
              <span className="font-bold text-green-700">
                {formatNumber(Math.round(summary.progress))}٪
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-green-600 transition-all duration-300"
                style={{ width: `${summary.progress}%` }}
              />
            </div>

            <p className="mt-3 text-sm text-gray-500">
              {summary.allReceived
                ? "تمام اقلام سفارش دریافت شده‌اند."
                : `${formatNumber(summary.remainingCount)} عدد هنوز باقی مانده است.`}
            </p>
          </div>

          {/* جدول اقلام */}
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
              <h3 className="font-bold text-gray-800">اقلام سفارش</h3>
              <p className="mt-1 text-sm text-gray-500">
                فقط تعداد دریافتی جدید این مرحله را وارد کن.
              </p>
            </div>

            {items.length === 0 ? (
              <div className="px-5 py-12 text-center text-gray-500">
                کالایی برای این سفارش ثبت نشده است.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-sm">
                  <thead className="bg-white text-gray-500">
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-4 text-right font-medium">
                        محصول
                      </th>
                      <th className="px-4 py-4 text-center font-medium">
                        سفارش
                      </th>
                      <th className="px-4 py-4 text-center font-medium">
                        دریافت قبلی
                      </th>
                      <th className="px-4 py-4 text-center font-medium">
                        دریافت جدید
                      </th>
                      <th className="px-4 py-4 text-center font-medium">
                        باقی‌مانده
                      </th>
                      <th className="px-4 py-4 text-right font-medium">
                        مبلغ این مرحله
                      </th>
                      <th className="px-4 py-4 text-center font-medium">
                        وضعیت
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.map((item) => {
                      const status = getItemStatus(item);
                      const unitPrice = Number(
                        item.unitPrice ?? item.price ?? 0,
                      );

                      const remainingBeforeThisReceipt = Math.max(
                        0,
                        item.orderedQuantity - item.previouslyReceived,
                      );

                      const remainingAfterThisReceipt = Math.max(
                        0,
                        remainingBeforeThisReceipt - item.newReceived,
                      );

                      return (
                        <tr
                          key={item.rowId}
                          className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                        >
                          <td className="px-4 py-4">
                            <p className="font-semibold text-gray-800">
                              {item.productName ||
                                item.name ||
                                `محصول ${item.productId ?? ""}`}
                            </p>
                            {item.sku && (
                              <p className="mt-1 text-xs text-gray-400">
                                {item.sku}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-4 text-center">
                            {formatNumber(item.orderedQuantity)}
                          </td>

                          <td className="px-4 py-4 text-center text-gray-600">
                            {formatNumber(item.previouslyReceived)}
                          </td>

                          <td className="px-4 py-4">
                            <div className="mx-auto flex w-fit items-center gap-1 rounded-lg border border-gray-200 p-1">
                              <button
                                type="button"
                                disabled={loading || item.newReceived <= 0}
                                onClick={() =>
                                  handleReceivedChange(
                                    item.rowId,
                                    item.newReceived - 1,
                                  )
                                }
                                className="rounded-md p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                                aria-label="کاهش دریافتی جدید"
                              >
                                <FiMinus size={14} />
                              </button>

                              <input
                                type="number"
                                min="0"
                                max={remainingBeforeThisReceipt}
                                disabled={loading}
                                value={item.newReceived}
                                onChange={(event) =>
                                  handleReceivedChange(
                                    item.rowId,
                                    event.target.value,
                                  )
                                }
                                className="w-16 rounded-md border-0 bg-transparent px-1 py-2 text-center font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                              />

                              <button
                                type="button"
                                disabled={
                                  loading ||
                                  item.newReceived >= remainingBeforeThisReceipt
                                }
                                onClick={() =>
                                  handleReceivedChange(
                                    item.rowId,
                                    item.newReceived + 1,
                                  )
                                }
                                className="rounded-md p-2 text-green-700 hover:bg-green-50 disabled:opacity-30"
                                aria-label="افزایش دریافتی جدید"
                              >
                                <FiPlus size={14} />
                              </button>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-center">
                            <span
                              className={
                                remainingAfterThisReceipt > 0
                                  ? "font-semibold text-amber-700"
                                  : "font-semibold text-green-700"
                              }
                            >
                              {formatNumber(remainingAfterThisReceipt)}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                            {formatPrice(item.newReceived * unitPrice)}
                          </td>

                          <td className="px-4 py-4 text-center">
                            <span
                              className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${status.className}`}
                            >
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* مبلغ‌ها */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-4">
              <p className="text-sm text-gray-500">مبلغ کل سفارش</p>
              <p className="mt-2 text-xl font-bold text-gray-900">
                {formatPrice(summary.totalAmount)}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-blue-700">مبلغ دریافت این مرحله</p>
              <p className="mt-2 text-xl font-bold text-blue-700">
                {formatPrice(summary.newReceivedAmount)}
              </p>
            </div>
          </div>

          {/* توضیحات */}
          <div>
            <label
              htmlFor="receive-note"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
            >
              <FiMessageCircle size={17} />
              توضیحات دریافت
            </label>

            <textarea
              id="receive-note"
              value={note}
              disabled={loading}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              placeholder="توضیحات مربوط به دریافت، کسری یا آسیب کالا..."
              className="w-full resize-y rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50"
            />
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
              <FiAlertCircle className="mt-0.5 shrink-0" size={20} />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
              <FiCheckCircle className="mt-0.5 shrink-0" size={20} />
              <div>
                <p className="font-semibold">{success}</p>
                <p className="mt-1 text-sm">
                  سرور پاسخ موفق داده است. برای نوبت بعدی، اطلاعات تازه سفارش را
                  بارگذاری کن.
                </p>
              </div>
            </div>
          )}

          {!summary.hasNewReceipt && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
              <FiAlertCircle className="mt-0.5 shrink-0" size={20} />
              <p className="text-sm">
                برای ثبت دریافت، مقدار حداقل یک محصول را در ستون دریافت جدید
                وارد کن.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <button
            type="button"
            disabled={loading}
            onClick={close}
            className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            بستن
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading || !summary.hasNewReceipt}
            className="cursor-pointer flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {loading ? (
              <>
                <FiLoader className="animate-spin" size={18} />
                در حال ثبت...
              </>
            ) : (
              <>
                <FiCheckCircle size={18} />
                ثبت دریافت این مرحله
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReceivePurchaseModal;
