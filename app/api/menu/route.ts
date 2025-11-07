import { NextResponse } from "next/server";
import { addDays, format } from "date-fns";

const baseMenu = {
  breakfast: ["Idli & Sambar", "Poha", "Masala Omelette", "Cut Fruits"],
  lunch: ["Veg Thali", "Dal Tadka", "Jeera Rice", "Grilled Chicken"],
  snacks: ["Samosa", "Banana", "Tea/Coffee"],
};

const altMenu = {
  breakfast: ["Upma", "Aloo Paratha", "Boiled Eggs", "Cut Fruits"],
  lunch: ["Paneer Butter Masala", "Roti", "Veg Pulao", "Fish Curry"],
  snacks: ["Biscuits", "Sandwich", "Tea/Coffee"],
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const qDate = url.searchParams.get("date");
  const tomorrow = addDays(new Date(), 1);
  const date = qDate || format(tomorrow, "yyyy-MM-dd");
  const dayIndex = new Date(date).getDay();
  const pick = dayIndex % 2 === 0 ? baseMenu : altMenu;
  return NextResponse.json({
    date,
    meals: {
      breakfast: { items: pick.breakfast },
      lunch: { items: pick.lunch },
      snacks: { items: pick.snacks },
    },
  });
}
