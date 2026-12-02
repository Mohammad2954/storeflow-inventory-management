import React, { useReducer, useState } from "react";
import FilterPurchasesItem from "./FilterPurchasesItem";
import PurchasesItem from "./PurchasesItem";
import useFetch from "../../hooks/useFetch";
import { getData } from "../../feature/Getdata/getData";
import toast from "react-hot-toast";
import EditPurchaseModal from "./EditPurchaseModal";
import PurchaseDetails from "./PurchaseDetails";

const initialFilterState = {
  searchInput: "",
  statusPurch: "all",
  suppliser: "all",
};

function filterReducer(state, action) {
  switch (action.type) {
    case "searchInput":
      return { ...state, searchInput: action.value };

    case "statusPurch":
      return { ...state, statusPurch: action.value };

    case "suppliser":
      return { ...state, suppliser: action.value };

    case "clear":
      return initialFilterState;

    default:
      return state;
  }
}

function PurchasesContainer() {
  const { data: purchases = [] } = useFetch("purchases");

  const [show, setShow] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [purchaseFind, setPurchaseFind] = useState(null);

  const [state, dispatch] = useReducer(filterReducer, initialFilterState);

  const uniqueWords = (words) => {
    return [...new Set(words.filter(Boolean))];
  };

  const allStatus = uniqueWords(purchases.map((item) => item.status));

  const allSuppliser = uniqueWords(purchases.map((item) => item.supplierName));

  const filteredPurchases = purchases.filter((item) => {
    const search = state.searchInput.trim().toLowerCase();

    const matchesSearch =
      String(item.orderNumber ?? "")
        .toLowerCase()
        .includes(search) ||
      String(item.supplierName ?? "")
        .toLowerCase()
        .includes(search);

    const matchesStatus =
      state.statusPurch === "all" || item.status === state.statusPurch;

    const matchesSupplier =
      state.suppliser === "all" || item.supplierName === state.suppliser;

    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const delpurchase = async (id) => {
    try {
      const data = await getData(`purchases/${id}`, "DELETE");

      if (data?.message === "سفارش خرید حذف شد.") {
        toast.success(data.message);
      } else {
        toast.error(data?.message || "حذف سفارش انجام نشد.");
      }
    } catch {
      toast.error("خطا در حذف سفارش خرید.");
    }
  };

  const editpurchase = (id) => {
    const purchase = purchases.find((item) => String(item.id) === String(id));

    if (!purchase) {
      toast.error("سفارش موردنظر پیدا نشد.");
      return;
    }

    setPurchaseFind(purchase);
    setShow(true);
  };

  const showPurchaseDetails = (id) => {
    const purchase = purchases.find((item) => String(item.id) === String(id));

    if (!purchase) {
      toast.error("سفارش موردنظر پیدا نشد.");
      return;
    }

    setPurchaseFind(purchase);
    setShowDetail(true);
  };

  return (
    <>
      <div className="mt-8 w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:bg-gray-800">
        <FilterPurchasesItem
          state={state}
          dispatch={dispatch}
          allStatus={allStatus}
          allSuppliser={allSuppliser}
        />

        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full overflow-hidden rounded-t-2xl shadow-sm">
            <thead>
              <tr className="rounded-t-2xl bg-gray-300 text-center text-gray-600 dark:bg-gray-800 dark:text-white">
                <th className="px-2 py-3">شماره سفارش</th>
                <th className="py-3">تأمین‌کننده</th>
                <th className="py-3">تاریخ سفارش</th>
                <th className="py-3">تعداد اقلام</th>
                <th className="py-3">مبلغ کل</th>
                <th className="py-3">وضعیت</th>
                <th className="py-3">تاریخ دریافت</th>
                <th className="py-3">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {filteredPurchases.length > 0 ? (
                filteredPurchases.map((item) => (
                  <PurchasesItem
                    key={item.id}
                    {...item}
                    delpurchase={delpurchase}
                    editpurchase={editpurchase}
                    changeShow={() => editpurchase(item.id)}
                    showDetailItem={() => showPurchaseDetails(item.id)}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-sm text-gray-500"
                  >
                    سفارشی با این مشخصات پیدا نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {show && purchaseFind && (
        <EditPurchaseModal
          changeShow={() => setShow(false)}
          purchase={purchaseFind}
        />
      )}

      {showDetail && purchaseFind && (
        <PurchaseDetails
          close={() => setShowDetail(false)}
          purchase={purchaseFind}
        />
      )}
    </>
  );
}

export default PurchasesContainer;
