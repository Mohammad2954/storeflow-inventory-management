import React from "react";
import {
  FiX,
  FiPackage,
  FiTruck,
  FiCalendar,
  FiCreditCard,
  FiFileText,
  FiCheckCircle,
  FiClock,
  FiXCircle,
} from "react-icons/fi";

const money = (value) => `${Number(value || 0).toLocaleString("fa-IR")} تومان`;

const date = (value) => {
  if (!value) return "ثبت نشده";

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return String(value);

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsed);
};

function StatusBadge({ status }) {
  const value = String(status || "نامشخص").trim();

  const isCancelled = ["لغوشده", "لغو شده", "cancelled", "canceled"].includes(
    value.toLowerCase(),
  );

  const isReceived = [
    "دریافت‌شده",
    "دریافت شده",
    "تکمیل‌شده",
    "تکمیل شده",
    "received",
    "completed",
  ].includes(value.toLowerCase());

  const Icon = isCancelled ? FiXCircle : isReceived ? FiCheckCircle : FiClock;

  const colorClass = isCancelled
    ? "bg-red-50 text-red-700"
    : isReceived
      ? "bg-green-50 text-green-700"
      : "bg-amber-50 text-amber-700";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${colorClass}`}
    >
      <Icon size={14} />
      {value}
    </span>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-xs text-gray-500">{label}</p>
      <p className="break-words text-sm font-semibold text-gray-800">
        {value ?? "ثبت نشده"}
      </p>
    </div>
  );
}

function PurchaseDetails({ purchase, close }) {
  console.log(purchase);

  if (!purchase) return null;

  const items = Array.isArray(purchase.items) ? purchase.items : [];

  const getQuantity = (item) => Number(item.quantity ?? item.count ?? 0);

  const getUnitPrice = (item) =>
    Number(item.unitPrice ?? item.price ?? item.purchasePrice ?? 0);

  const getItemTotal = (item) =>
    Number(
      item.totalPrice ?? item.total ?? getQuantity(item) * getUnitPrice(item),
    );

  const calculatedSubtotal = items.reduce(
    (sum, item) => sum + getItemTotal(item),
    0,
  );

  const subtotal = Number(purchase.subtotal ?? calculatedSubtotal);
  const shipping = Number(purchase.shippingCost ?? 0);

  const total = Number(
    purchase.totalAmount ?? purchase.total ?? subtotal + shipping,
  );

  const paid = Number(purchase.paidAmount ?? 0);

  const remaining = Number(
    purchase.remainingAmount ?? Math.max(0, total - paid),
  );

  const orderNumber = purchase.orderNumber || `P-${purchase.id}`;

  const orderDate = purchase.orderDate || purchase.date;

  const paymentStatus =
    purchase.paymentStatus ||
    (remaining <= 0 ? "تسویه‌شده" : paid > 0 ? "بدهکار" : "پرداخت‌نشده");

  const itemCount = Number(
    purchase.itemsCount ??
      items.reduce((sum, item) => sum + getQuantity(item), 0),
  );

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-details-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-xl bg-green-50 p-3 text-green-700">
              <FiPackage size={22} />
            </div>

            <div className="min-w-0">
              <h2
                id="purchase-details-title"
                className="font-bold text-gray-900 sm:text-lg"
              >
                جزئیات سفارش خرید
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                شماره سفارش:{" "}
                <span dir="ltr" className="font-semibold text-gray-700">
                  {orderNumber}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label="بستن جزئیات"
            className="shrink-0 cursor-pointer rounded-xl p-2.5 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto p-4 sm:p-7">
          {/* Financial summary */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "مبلغ کل سفارش",
                value: money(total),
                icon: FiCreditCard,
              },
              {
                label: "مبلغ پرداخت‌شده",
                value: money(paid),
                icon: FiCheckCircle,
              },
              {
                label: "مانده پرداخت",
                value: money(remaining),
                icon: FiFileText,
              },
              {
                label: "تعداد واحدها",
                value: itemCount.toLocaleString("fa-IR"),
                icon: FiPackage,
              },
            ].map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-gray-200 bg-white p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-500">{card.label}</span>
                    <Icon className="shrink-0 text-green-600" size={18} />
                  </div>

                  <p className="break-words text-base font-bold text-gray-900">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Supplier and order information */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-4">
                <FiTruck className="text-green-600" size={19} />
                <h3 className="font-bold text-gray-800">اطلاعات تأمین‌کننده</h3>
              </div>

              <div className="grid grid-cols-2 gap-5 p-4">
                <InfoItem
                  label="نام تأمین‌کننده"
                  value={purchase.supplierName || "ثبت نشده"}
                />

                <InfoItem
                  label="شناسه تأمین‌کننده"
                  value={purchase.supplierId ?? "—"}
                />
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-4">
                <FiCalendar className="text-green-600" size={19} />
                <h3 className="font-bold text-gray-800">اطلاعات سفارش</h3>
              </div>

              <div className="grid grid-cols-2 gap-5 p-4">
                <InfoItem label="تاریخ ثبت سفارش" value={date(orderDate)} />

                <InfoItem
                  label="تاریخ مورد انتظار"
                  value={date(purchase.expectedDate)}
                />

                <InfoItem
                  label="تاریخ دریافت"
                  value={date(purchase.receivedDate || purchase.receivedAt)}
                />

                <div>
                  <p className="mb-2 text-xs text-gray-500">وضعیت سفارش</p>
                  <StatusBadge status={purchase.status} />
                </div>

                <div className="col-span-2 border-t border-gray-100 pt-4">
                  <p className="mb-2 text-xs text-gray-500">وضعیت پرداخت</p>

                  <span
                    className={`inline-flex rounded-lg px-3 py-1.5 text-xs font-medium ${
                      remaining <= 0
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {paymentStatus}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Products */}
          <section className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
              <div className="flex items-center gap-2">
                <FiPackage className="text-green-600" size={19} />
                <h3 className="font-bold text-gray-800">محصولات سفارش</h3>
              </div>

              <span className="text-xs text-gray-500">
                {items.length.toLocaleString("fa-IR")} ردیف محصول
              </span>
            </div>

            {items.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-right text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">محصول</th>
                      <th className="px-4 py-3 font-medium">شناسه</th>
                      <th className="px-4 py-3 font-medium">تعداد</th>
                      <th className="px-4 py-3 font-medium">قیمت واحد</th>
                      <th className="px-4 py-3 font-medium">مبلغ کل</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {items.map((item, index) => {
                      const quantity = getQuantity(item);
                      const unitPrice = getUnitPrice(item);

                      return (
                        <tr
                          key={item.productId ?? index}
                          className="transition hover:bg-gray-50"
                        >
                          <td className="px-4 py-4 font-medium text-gray-800">
                            {item.productName ||
                              item.product ||
                              item.name ||
                              "محصول بدون نام"}
                          </td>

                          <td className="px-4 py-4 text-gray-500">
                            {item.productId ?? "—"}
                          </td>

                          <td className="px-4 py-4 text-gray-600">
                            {quantity.toLocaleString("fa-IR")}
                          </td>

                          <td className="px-4 py-4 text-gray-600">
                            {money(unitPrice)}
                          </td>

                          <td className="px-4 py-4 font-semibold text-gray-800">
                            {money(getItemTotal(item))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-gray-500">
                محصولی در این سفارش ثبت نشده است.
              </div>
            )}

            {/* Totals */}
            <div className="border-t border-gray-100 bg-gray-50 p-4 sm:p-5">
              <div className="mr-auto max-w-sm space-y-3">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-500">جمع محصولات</span>
                  <span className="font-medium text-gray-800">
                    {money(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-500">هزینه ارسال</span>
                  <span className="font-medium text-gray-800">
                    {money(shipping)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 border-t border-gray-200 pt-3">
                  <span className="font-bold text-gray-900">مبلغ نهایی</span>
                  <span className="font-bold text-green-700">
                    {money(total)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-500">پرداخت‌شده</span>
                  <span className="font-medium text-gray-800">
                    {money(paid)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-500">مانده بدهی</span>
                  <span className="font-bold text-red-600">
                    {money(remaining)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
              <FiFileText className="text-green-600" size={18} />
              توضیحات سفارش
            </h3>

            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
              {purchase.description || "توضیحی برای این سفارش ثبت نشده است."}
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-gray-200 bg-white px-5 py-4">
          <button
            type="button"
            onClick={close}
            className="cursor-pointer rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            بستن جزئیات
          </button>
        </div>
      </div>
    </div>
  );
}

export default PurchaseDetails;
