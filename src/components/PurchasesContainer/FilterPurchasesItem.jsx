import React from "react";
import { CiSearch } from "react-icons/ci";
import { TbFilterMinus } from "react-icons/tb";
import FindDate from "../../feature/components/FindDate";

function FilterPurchasesItem({ state, dispatch, allStatus, allSuppliser }) {
  return (
    <div className="flex items-center gap-4 p-4">
      <div className="relative w-xl shrink-0">
        <CiSearch className="absolute right-2 top-1/2 -translate-y-1/2 z-10 size-5" />

        <input
          value={state.searchInput}
          onChange={(e) => {
            dispatch({ type: "searchInput", value: e.target.value });
          }}
          className="border border-gray-300 outline-none py-2 px-4 pr-8 rounded-xl text-sm w-full"
          type="text"
          placeholder="جستجو نام یا کد ..."
        />
      </div>

      <div className="flex items-center gap-4 w-full pr-4">
        <select
          className="text-sm border border-gray-300 shadow-sm px-4 py-2 rounded-lg outline-none bg-white"
          defaultValue="all"
          value={state.statusPurch}
          onChange={(e) => {
            dispatch({ type: "statusPurch", value: e.target.value });
          }}
        >
          <option value="all">همه وضعیت‌ها</option>
          {allStatus.map((e) => (
            <option value={e}>{e}</option>
          ))}
        </select>

        {/* فیلتر تأمین‌کننده */}
        <select
          value={state.suppliser}
          onChange={(e) => {
            dispatch({ type: "suppliser", value: e.target.value });
          }}
          className="text-sm border border-gray-300 shadow-sm px-4 py-2 rounded-lg outline-none bg-white"
          defaultValue="all"
        >
          <option value="all">همه تأمین‌کنندگان</option>
          {allSuppliser.map((e) => (
            <option value={e}>{e}</option>
          ))}
        </select>
      </div>

      <button
        onClick={() => {
          dispatch({ type: "clear" });
        }}
        type="button"
        className="flex items-center justify-center gap-2 text-sm border bg-gray-200 border-gray-300 dark:bg-gray-800 shadow-sm px-4 py-2 rounded-lg whitespace-nowrap"
      >
        <TbFilterMinus />
        پاک کردن فیلترها
      </button>
    </div>
  );
}

export default FilterPurchasesItem;
