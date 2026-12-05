import React, { useMemo, useState } from "react";
import CategorySalesChart from "../report/components/CategorySalesChart";
import LineChartReports from "../report/components/LineChartReports";
import FilterReportItem from "../report/components/FilterReportItem";
import { salesInvoices } from "../../data/salesInvoices";
import SalesItem from "./SalesItem";
import InfoCounter from "../../feature/components/InfoCounter";
import Counter from "../../feature/components/Counter";
import { categorySales } from "../../data/reportData";
import useFetch from "../../hooks/useFetch";
import SaleDetailsModal from "./SaleDetailsModal";
import { useReducer } from "react";

function SalesContainer() {
  const { data: sales } = useFetch("sales");
  const [showDetail, setShowDetail] = useState(false);
  const [sale, setsale] = useState([]);
  const findSale = (id) => {
    let result = sales.find((e) => e.id === id);
    setsale(result);
  };
  const reduce = (state, action) => {
    switch (action.type) {
      case "search":
        return { ...state, searchInput: action.value };

      case "status":
        return { ...state, status: action.value };

      case "paymentStatus":
        return { ...state, paymentStatus: action.value };

      case "paymentMethod":
        return { ...state, paymentMethod: action.value };

      case "startDate":
        return { ...state, startDate: action.value };

      case "endDate":
        return { ...state, endDate: action.value };

      case "clear":
        return {
          searchInput: "",
          status: "all",
          paymentStatus: "all",
          paymentMethod: "all",
          startDate: "",
          endDate: "",
        };

      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reduce, {
    searchInput: "",
    status: "all",
    paymentStatus: "all",
    paymentMethod: "all",
    startDate: "",
    endDate: "",
  });
  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const search = state.searchInput.trim().toLowerCase();

      const matchesSearch =
        !search ||
        String(sale.invoiceNumber ?? "")
          .toLowerCase()
          .includes(search) ||
        String(
          typeof sale.customer === "string"
            ? sale.customer
            : (sale.customer?.name ?? ""),
        )
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        state.status === "all" || sale.status === state.status;

      const matchesPaymentStatus =
        state.paymentStatus === "all" ||
        sale.paymentStatus === state.paymentStatus;

      const matchesPaymentMethod =
        state.paymentMethod === "all" ||
        sale.paymentMethod === state.paymentMethod;

      const saleDate = sale.date
        ? new Date(sale.date).toISOString().slice(0, 10)
        : "";

      const matchesStartDate = !state.startDate || saleDate >= state.startDate;

      const matchesEndDate = !state.endDate || saleDate <= state.endDate;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPaymentStatus &&
        matchesPaymentMethod &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [sales, state]);
  return (
    <>
      <div>
        <div className="grid grid-cols-2 gap-6 mt-8">
          <CategorySalesChart
            data={categorySales}
            info={" فروش بر اساس دسته‌بندی"}
            description={" سهم هر دسته از مجموع فروش"}
          />
          <LineChartReports />
        </div>
        <div className="w-full border border-gray-200 rounded-2xl overflow-hidden mt-8 shadow-sm bg-white dark:bg-gray-800">
          <FilterReportItem state={state} dispatch={dispatch} />
          <div className="px-4 rounded-t-2xl overflow-hidden border-gray-200 pb-4">
            <table className="w-full shadow-sm  rounded-t-2xl overflow-hidden">
              <thead>
                <tr className="text-gray-600 bg-gray-300 dark:bg-gray-800 dark:text-white rounded-t-2xl ">
                  <th className="py-3"> شماره فاکتور</th>
                  <th>تاریخ</th>
                  <th>مشتری</th>
                  <th>مبلغ کل</th>
                  <th>تخفیف</th>
                  <th>روش پرداخت</th>
                  <th>وضعیت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.length > 0 ? (
                  filteredSales.map((item) => (
                    <SalesItem
                      key={item.id}
                      {...item}
                      show={() => {
                        findSale(item.id);
                        setShowDetail(true);
                      }}
                      findSale={findSale}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500">
                      فاکتوری با این مشخصات پیدا نشد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mb-4 px-4">
            {/* <InfoCounter first={1} second={5} third={25} />
          <Counter /> */}
          </div>
        </div>
      </div>
      {showDetail ? (
        <SaleDetailsModal
          isOpen={() => {
            setShowDetail(true);
          }}
          onClose={() => {
            setShowDetail(false);
          }}
          sale={sale}
        />
      ) : null}
    </>
  );
}

export default SalesContainer;
