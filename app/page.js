"use client";

import { useState } from "react";
import HomePage from "@/components/HomePage";

const getFormattedDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export default function Home() {
    const today = new Date();
    const prevDate = new Date();
    prevDate.setMonth(today.getMonth()-1);
    const [dateRange, setDateRange] = useState(
        { start: getFormattedDate(prevDate), end: getFormattedDate(today) });

    return <HomePage dateRange={dateRange} setDateRange={setDateRange} />;
}
