import React, { useReducer, useState } from "react";
import FilterPurchasesItem from "./FilterPurchasesItem";
import PurchasesItem from "./PurchasesItem";
import InfoCounter from "../../feature/components/InfoCounter";
import Counter from "../../feature/components/Counter";
import LastBuy from "./LastBuy";
import useFetch from "../../hooks/useFetch";
import { getData } from "../../feature/Getdata/getData";
import toast from "react-hot-toast";
import EditPurchaseModal from "./EditPurchaseModal";
import SupplierDetailsDesign from "../suppliser/SupplierDetails";
import PurchaseDetails from "./PurchaseDetails";

function PurchasesContainer() {
  const { data: purchases } = useFetch("purchases");
  const [show, setShow] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [purchaseFind, setpurchaseFind] = useState(null);

  const reducer = (state, action) => {
    switch (action.type) {
      case "searchInput":
        return { ...state, searchInput: action.value };
      case "statusPurch":
        return { ...state, statusPurch: action.value };
      case "suppliser":
        return { ...state, suppliser: action.value };
      case "clear":
        return {
          ...state,
          searchInput: "",
          statusPurch: "all",
          suppliser: "all",
        };

      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, {
    searchInput: "",
    statusPurch: "all",
    suppliser: "all",
  });
  const allStatus = () => {
    let data = purchases.map((e) => e.status);
    data = uniqueWords(data);
    return data;
  };
  const allSuppliser = () => {
    let data = purchases.map((e) => e.supplierName);
    data = uniqueWords(data);
    return data;
  };
  const uniqueWords = (words) => {
    return words.reduce((acc, word) => {
      if (!acc.includes(word)) {
        acc.push(word);
      }

      return acc;
    }, []);
  };
  const delpurchase = async (id) => {
    const data = await getData(`purchases/${id}`, "DELETE");
    if (data.message === "سفارش خرید حذف شد.") {
      toast.success(data.message);
    }
  };
  const editpurchase = (id) => {
    const data = purchases.find((e) => String(e.id) === String(id));

    if (!data) {
      toast.error("سفارش موردنظر پیدا نشد.");
      return;
    }

    setpurchaseFind(data);
  };

  return (
    <>
      <div className="w-full border border-gray-200 rounded-2xl overflow-hidden mt-8 shadow-sm bg-white dark:bg-gray-800">
        <FilterPurchasesItem
          state={state}
          dispatch={dispatch}
          allStatus={allStatus()}
          allSuppliser={allSuppliser()}
        />
        <div className="px-4 rounded-t-2xl overflow-hidden border-gray-200 pb-4">
          <table className="w-full shadow-sm  rounded-t-2xl overflow-hidden">
            <thead>
              <tr className="text-gray-600 bg-gray-300 dark:bg-gray-800 dark:text-white rounded-t-2xl text-center">
                <th className=" px-2">شماره سفارش</th>
                <th className="py-3">تأمین‌کننده</th>
                <th>تاریخ سفارش</th>
                <th>تعداد اقلام</th>
                <th>مبلغ کل</th>
                <th>وضعیت</th>
                <th>تاریخ دریافت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((item) => (
                <PurchasesItem
                  key={item.id}
                  {...item}
                  delpurchase={delpurchase}
                  editpurchase={editpurchase}
                  changeShow={() => {
                    setShow(!show);
                  }}
                  showDetailItem={() => {
                    setShowDetail(!showDetail);
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between mb-4 px-4">
          {/* <InfoCounter first={1} second={5} third={25} />
          <Counter /> */}
        </div>
      </div>
      {/* <LastBuy /> */}
      {show && purchaseFind && (
        <EditPurchaseModal
          changeShow={() => {
            setShow(!show);
          }}
          purchase={purchaseFind}
        />
      )}
      {showDetail ? (
        <PurchaseDetails
          close={() => {
            setShowDetail(!showDetail);
          }}
          purchase={purchaseFind}
        />
      ) : null}
    </>
  );
}

export default PurchasesContainer;
