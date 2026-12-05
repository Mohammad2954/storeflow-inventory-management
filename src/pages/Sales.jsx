import React, { useEffect, useState } from "react";
import TopPage from "../feature/components/TopPage";
import SalesContainer from "../components/Sales/SalesContainer";
import {
  FaChartLine,
  FaClipboardList,
  FaMoneyBillWave,
  FaShoppingBasket,
  FaShoppingCart,
} from "react-icons/fa";
import CardSection from "../feature/Cards/CardSection";
import useFetch from "../hooks/useFetch";
import { findDataCards } from "../feature/GetDataCard/findDataCards";
import { getTodayDate } from "../feature/GetToday/getToday";
import NewSaleModal from "../components/Sales/NewSaleModal";
import toast from "react-hot-toast";
import { getData } from "../feature/Getdata/getData";

function Sales() {
  const { data } = useFetch("sales");

  const [dataCard, setDataCard] = useState([]);
  const [showAdd, setShowAdd] = useState(false);

  const firstCard = (items) => {
    const today = getTodayDate();

    return items
      .filter((sale) => sale.date === today)
      .reduce((total, sale) => total + Number(sale.totalAmount || 0), 0)
      .toLocaleString();
  };

  const secondCard = (items) => {
    const today = getTodayDate();

    return items.filter((sale) => sale.date === today).length;
  };

  const thirdCard = (items) => {
    return items.filter((sale) => sale.status === "در حال پردازش").length;
  };

  const forthCard = (items) => {
    if (!items.length) return "0";

    const total = items.reduce(
      (sum, sale) => sum + Number(sale.totalAmount || 0),
      0,
    );

    return Math.round(total / items.length).toLocaleString();
  };

  useEffect(() => {
    if (!Array.isArray(data) || data.length === 0) {
      setDataCard([]);
      return;
    }

    const cards = findDataCards(
      data,
      "without helperdata",
      firstCard,
      "مجموع فروش امروز",
      FaMoneyBillWave,
      "text-green-600",
      "bg-green-50",
      secondCard,
      "فاکتورهای امروز",
      FaClipboardList,
      "text-blue-600",
      "bg-blue-50",
      thirdCard,
      "فاکتورهای در انتظار",
      FaShoppingCart,
      "text-amber-600",
      "bg-amber-50",
      forthCard,
      "میانگین مبلغ فروش",
      FaChartLine,
      "text-purple-600",
      "bg-purple-50",
    );

    setDataCard(cards);
  }, [data]);

  const handleSaleSubmit = async (sale) => {
    try {
      if (!sale?.customerId) {
        throw new Error("لطفاً مشتری را انتخاب کنید.");
      }

      if (!sale?.items?.length) {
        throw new Error("حداقل یک محصول به فاکتور اضافه کنید.");
      }

      const saleData = {
        customerId: Number(sale.customerId),

        items: sale.items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      };

      await getData("sales", "POST", saleData);

      toast.success("فروش با موفقیت ثبت شد");
      setShowAdd(false);
    } catch (error) {
      toast.error(error.message || "ثبت فروش ناموفق بود");
      throw error;
    }
  };

  return (
    <>
      <CardSection card={dataCard} />

      <div>
        <div className="flex items-center gap-2 px-8">
          <FaShoppingBasket className="size-8" />

          <TopPage
            name="فروش ها"
            btn="ثبت فروش جدید"
            func={() => setShowAdd(true)}
          />
        </div>

        <SalesContainer />
      </div>

      {showAdd && (
        <NewSaleModal
          onClose={() => setShowAdd(false)}
          onSubmit={handleSaleSubmit}
        />
      )}
    </>
  );
}

export default Sales;
