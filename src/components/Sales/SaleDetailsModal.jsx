import React from "react";
import {
  FiX,
  FiFileText,
  FiUser,
  FiCalendar,
  FiPhone,
  FiPackage,
  FiPrinter,
  FiCreditCard,
  FiCheckCircle,
  FiClock,
  FiTrendingUp,
  FiDollarSign,
} from "react-icons/fi";
import useFetch from "../../hooks/useFetch";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price) || 0);

const formatDate = (date) => {
  if (!date) return "ثبت نشده";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsedDate);
};

const parseItems = (items) => {
  if (Array.isArray(items)) return items;

  if (typeof items === "string") {
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

function SaleDetailsModal({ isOpen, onClose, sale }) {
  const { data: cus } = useFetch(`customers/${sale.customerId}`);
  if (!isOpen || !sale) return null;

  const items = parseItems(sale.items);

  const totalQuantity = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );

  const subtotal = Number(sale.subtotal ?? sale.totalAmount ?? sale.total ?? 0);

  const discountAmount = Number(sale.discountAmount ?? sale.discount ?? 0);

  const totalAmount = Number(
    sale.totalAmount ?? sale.total ?? subtotal - discountAmount,
  );

  const paidAmount = Number(sale.paidAmount ?? 0);

  const remainingAmount = Number(
    sale.remainingAmount ?? Math.max(totalAmount - paidAmount, 0),
  );

  const costAmount = Number(sale.costAmount ?? 0);
  const profitAmount = Number(sale.profitAmount ?? totalAmount - costAmount);

  const customerName =
    typeof sale.customer === "string"
      ? sale.customer
      : sale.customer?.name || sale.customerName || "مشتری متفرقه";

  const customerPhone =
    typeof sale.customer === "object"
      ? sale.customer?.phone
      : sale.customerPhone;

  const customerCode =
    typeof sale.customer === "object" ? sale.customer?.code : sale.customerCode;

  const paymentStatus = sale.paymentStatus || "نامشخص";
  const isPaid = paymentStatus === "پرداخت‌شده";
  const isCancelled = sale.status === "لغوشده" || sale.status === "لغو شده";

  const getPaymentStyle = () => {
    if (isPaid) return "bg-green-50 text-green-700";

    if (remainingAmount > 0 && paidAmount > 0) {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-red-50 text-red-700";
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sale-details-title"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-gray-50 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <FiFileText size={22} />
            </div>

            <div className="min-w-0">
              <h2
                id="sale-details-title"
                className="text-base font-bold text-gray-800 sm:text-lg"
              >
                جزئیات فاکتور فروش
              </h2>

              <p className="mt-1 break-all text-xs text-gray-500 sm:text-sm">
                شماره فاکتور: {sale.invoiceNumber || sale.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="cursor-pointer shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto p-4 sm:p-6">
          {/* Invoice information */}
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                <FiCalendar className="text-green-600" />
                تاریخ ثبت
              </div>

              <p className="font-semibold text-gray-800">
                {formatDate(sale.date)}
              </p>

              {sale.time && (
                <p className="mt-1 text-sm text-gray-500">ساعت {sale.time}</p>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                <FiPackage className="text-green-600" />
                تعداد کالاها
              </div>

              <p className="text-xl font-bold text-gray-800">
                {formatPrice(totalQuantity)}
                <span className="mr-1 text-sm font-normal text-gray-500">
                  عدد
                </span>
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {formatPrice(items.length)} نوع محصول
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                <FiCreditCard className="text-green-600" />
                وضعیت پرداخت
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${getPaymentStyle()}`}
              >
                {isPaid ? <FiCheckCircle /> : <FiClock />}

                {paymentStatus}
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                <FiFileText className="text-green-600" />
                وضعیت فاکتور
              </div>

              <span
                className={`inline-flex rounded-lg px-3 py-1.5 text-sm font-medium ${
                  isCancelled
                    ? "bg-red-50 text-red-700"
                    : "bg-blue-50 text-blue-700"
                }`}
              >
                {sale.status || "ثبت‌شده"}
              </span>
            </div>
          </div>

          {/* Customer information */}
          <section className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 sm:px-5">
              <FiUser className="text-green-600" size={19} />

              <h3 className="font-bold text-gray-800">اطلاعات مشتری</h3>
            </div>

            <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-3 sm:p-5">
              <div>
                <p className="mb-2 text-xs text-gray-500">نام مشتری</p>

                <p className="font-semibold text-gray-800">{customerName}</p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500">شناسه مشتری</p>

                <p className="font-medium text-gray-800">
                  {sale.customerId ?? customerCode ?? "ثبت نشده"}
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1 text-xs text-gray-500">
                  <FiPhone />
                  شماره تماس
                </p>

                <p dir="ltr" className="text-right font-medium text-gray-800">
                  {cus.phone || "ثبت نشده"}
                </p>
              </div>
            </div>
          </section>

          {/* Products table */}
          <section className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5">
              <h3 className="font-bold text-gray-800">محصولات فاکتور</h3>

              <span className="text-xs text-gray-500">
                {formatPrice(items.length)} ردیف
              </span>
            </div>

            {items.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-right font-medium">
                        محصول
                      </th>

                      <th className="px-4 py-3 text-center font-medium">
                        تعداد
                      </th>

                      <th className="px-4 py-3 text-left font-medium">
                        قیمت واحد
                      </th>

                      <th className="px-4 py-3 text-left font-medium">
                        مبلغ کل
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {items.map((item, index) => {
                      const quantity = Number(item.quantity) || 0;

                      const unitPrice = Number(
                        item.unitPrice ?? item.price ?? 0,
                      );

                      const lineTotal = Number(
                        item.totalPrice ?? item.total ?? quantity * unitPrice,
                      );

                      return (
                        <tr
                          key={item.productId ?? item.id ?? index}
                          className="transition hover:bg-gray-50"
                        >
                          <td className="px-4 py-4">
                            <p className="font-semibold text-gray-800">
                              {item.name ||
                                item.productName ||
                                "محصول بدون نام"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              کد کالا: {item.sku || "-"}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-center text-gray-700">
                            {formatPrice(quantity)}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-left text-gray-700">
                            {formatPrice(unitPrice)}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-left font-semibold text-gray-800">
                            {formatPrice(lineTotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">
                اطلاعات محصولات این فاکتور موجود نیست.
              </p>
            )}
          </section>

          {/* Payment and financial details */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Description and payment */}
            <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <h3 className="mb-4 font-bold text-gray-800">اطلاعات پرداخت</h3>

              <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <span className="text-sm text-gray-500">روش پرداخت</span>

                <span className="font-medium text-gray-800">
                  {sale.paymentMethod || "ثبت نشده"}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">مبلغ پرداخت‌شده</span>

                <span className="font-semibold text-green-600">
                  {formatPrice(paidAmount)} تومان
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">مانده قابل پرداخت</span>

                <span
                  className={`font-semibold ${
                    remainingAmount > 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {formatPrice(remainingAmount)} تومان
                </span>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  توضیحات فاکتور
                </p>

                <p className="text-sm leading-7 text-gray-500">
                  {sale.description || "توضیحاتی ثبت نشده است."}
                </p>
              </div>
            </section>

            {/* Financial summary */}
            <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <h3 className="mb-4 font-bold text-gray-800">
                خلاصه مالی فاکتور
              </h3>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-500">جمع مبلغ محصولات</span>

                <span className="font-medium text-gray-800">
                  {formatPrice(subtotal)} تومان
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-500">تخفیف</span>

                <span className="font-medium text-red-600">
                  {formatPrice(discountAmount)} تومان
                </span>
              </div>

              <div className="my-4 border-t border-dashed border-gray-200" />

              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-gray-800">
                  مبلغ نهایی فاکتور
                </span>

                <span className="text-lg font-extrabold text-green-600">
                  {formatPrice(totalAmount)}
                  <span className="mr-1 text-xs font-normal">تومان</span>
                </span>
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FiDollarSign className="text-gray-500" />
                    بهای تمام‌شده
                  </div>

                  <span className="font-semibold text-gray-800">
                    {formatPrice(costAmount)} تومان
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FiTrendingUp className="text-green-600" />
                    سود فروش
                  </div>

                  <span
                    className={`font-bold ${
                      profitAmount >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {formatPrice(profitAmount)} تومان
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white px-4 py-4 sm:px-6">
          <p className="break-all text-xs text-gray-400">
            {sale.invoiceNumber || `شناسه ${sale.id}`}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              بستن
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="cursor-pointer flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              <FiPrinter size={17} />
              چاپ فاکتور
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SaleDetailsModal;
