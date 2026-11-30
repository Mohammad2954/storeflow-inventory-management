import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { FaAngleDown } from "react-icons/fa";
import { TbFilterMinus } from "react-icons/tb";

function FilterSupplier({ statefilter, dispatchfilter }) {
  return (
    <div className="flex items-center p-4 gap-4">
      <div className="flex items-center relative w-xl">
        <CiSearch className="absolute right-2 z-10 size-5" />
        <input
          value={statefilter.searchInput}
          onChange={(e) => {
            dispatchfilter({ type: "searchInput", value: e.target.value });
          }}
          className="border border-gray-300 outline-none py-2 px-4 rounded-xl text-sm pr-8 w-full"
          type="text"
          placeholder="جستجو نام کد یا نام شرکت ..."
        />
      </div>

      <div className="flex items-center gap-4 w-full pr-4">
        {/* فیلتر وضعیت */}
        <div className="relative flex items-center gap-3 text-sm border border-gray-300 shadow-sm px-4 py-2 rounded-lg">
          <select
            value={statefilter.statusfilter}
            onChange={(e) => {
              dispatchfilter({ type: "statusfilter", value: e.target.value });
            }}
            className="appearance-none outline-none bg-transparent pr-1 pl-5 cursor-pointer"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
          <FaAngleDown className="absolute left-3 pointer-events-none" />
        </div>

        {/* فیلتر دسته‌بندی */}
        <div className="relative flex items-center gap-3 text-sm border border-gray-300 shadow-sm px-4 py-2 rounded-lg">
          <select
            value={statefilter.categoryfilter}
            onChange={(e) =>
              dispatchfilter({ type: "categoryfilter", value: e.target.value })
            }
            className="appearance-none outline-none bg-transparent pr-1 pl-5 cursor-pointer"
          >
            <option value="all">همه دسته‌بندی‌ها</option>
            <option value="مواد غذایی">مواد غذایی</option>
            <option value="نوشیدنی">نوشیدنی</option>
            <option value="لوازم مصرفی">لوازم مصرفی</option>
            <option value="بهداشتی">بهداشتی</option>
            <option value="سایر">سایر</option>
          </select>
          <FaAngleDown className="absolute left-3 pointer-events-none" />
        </div>
      </div>

      <button
        onClick={() => {
          dispatchfilter({ type: "clear" });
        }}
        className="cursor-pointer flex items-center gap-4 text-sm border bg-gray-200 border-gray-300 dark:bg-gray-800 shadow-sm px-4 py-2 rounded-lg w-72 whitespace-nowrap"
      >
        <TbFilterMinus />
        پاک کردن فیلترها
      </button>
    </div>
  );
}

export default FilterSupplier;
