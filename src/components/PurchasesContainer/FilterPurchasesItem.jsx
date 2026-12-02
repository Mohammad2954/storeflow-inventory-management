import React from "react";
import { CiSearch } from "react-icons/ci";
import { TbFilterMinus } from "react-icons/tb";

function FilterPurchasesItem({
  state,
  dispatch,
  allStatus = [],
  allSuppliser = [],
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <div className="relative w-full shrink-0 md:w-72">
        <CiSearch className="absolute right-2 top-1/2 z-10 size-5 -translate-y-1/2" />

        <input
          value={state.searchInput}
          onChange={(e) =>
            dispatch({
              type: "searchInput",
              value: e.target.value,
            })
          }
          className="w-full rounded-xl border border-gray-300 py-2 pr-8 pl-4 text-sm outline-none focus:border-green-500"
          type="text"
          placeholder="جستجو نام یا کد سفارش..."
        />
      </div>

      <div className="flex w-full flex-wrap items-center gap-3 md:w-auto md:flex-1">
        <select
          value={state.statusPurch}
          onChange={(e) =>
            dispatch({
              type: "statusPurch",
              value: e.target.value,
            })
          }
          className="min-w-40 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-green-500"
        >
          <option value="all">همه وضعیت‌ها</option>

          {allStatus.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={state.suppliser}
          onChange={(e) =>
            dispatch({
              type: "suppliser",
              value: e.target.value,
            })
          }
          className="min-w-48 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-green-500"
        >
          <option value="all">همه تأمین‌کنندگان</option>

          {allSuppliser.map((supplier) => (
            <option key={supplier} value={supplier}>
              {supplier}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={() => dispatch({ type: "clear" })}
        type="button"
        className="cursor-pointer flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 text-sm shadow-sm transition hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
      >
        <TbFilterMinus />
        پاک کردن فیلترها
      </button>
    </div>
  );
}

export default FilterPurchasesItem;
