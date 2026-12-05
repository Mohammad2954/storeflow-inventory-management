import React from "react";
import { CiSearch } from "react-icons/ci";
import { FaAngleDown } from "react-icons/fa";
import { TbFilterMinus } from "react-icons/tb";

function FilterReportItem({ state, dispatch }) {
  return (
    <div className="flex flex-col gap-3 p-4 xl:flex-row xl:items-center">
      {/* جست‌وجو */}
      <div className="relative w-full xl:w-80">
        <CiSearch className="absolute right-3 top-1/2 z-10 size-5 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={state.searchInput}
          onChange={(e) =>
            dispatch({
              type: "search",
              value: e.target.value,
            })
          }
          placeholder="جست‌وجو نام مشتری یا شماره فاکتور..."
          className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pr-10 pl-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        {/* وضعیت فاکتور */}
        <div className="relative w-full sm:flex-1">
          <select
            value={state.status}
            onChange={(e) =>
              dispatch({
                type: "status",
                value: e.target.value,
              })
            }
            className="w-full appearance-none rounded-xl border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">همه وضعیت‌های فاکتور</option>
            <option value="تکمیل‌شده">تکمیل‌شده</option>
            <option value="در انتظار پرداخت">در انتظار پرداخت</option>
            <option value="لغوشده">لغوشده</option>
          </select>

          <FaAngleDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        </div>

        {/* روش پرداخت */}
        <div className="relative w-full sm:flex-1">
          <select
            value={state.paymentMethod}
            onChange={(e) =>
              dispatch({
                type: "paymentMethod",
                value: e.target.value,
              })
            }
            className="w-full appearance-none rounded-xl border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">همه روش‌های پرداخت</option>
            <option value="نقدی">نقدی</option>
            <option value="کارت‌خوان">کارت‌خوان</option>
            <option value="چک">چک</option>
          </select>

          <FaAngleDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        </div>
      </div>

      {/* پاک کردن فیلترها */}
      <button
        type="button"
        onClick={() => dispatch({ type: "clear" })}
        className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-gray-100 px-4 py-2.5 text-sm text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-red-950"
      >
        <TbFilterMinus className="size-5" />
        پاک کردن فیلترها
      </button>
    </div>
  );
}

export default FilterReportItem;
