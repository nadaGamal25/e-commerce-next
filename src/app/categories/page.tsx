import { Metadata } from "next";
import CategoriesClientPage from "./CategoriesClientPage";

export const metadata: Metadata = {
  title: "Categories |  E-Commerce",
  description: "Browse all product categories and find exactly what you're looking for.",
};

export default function CategoriesPage() {
  return <CategoriesClientPage />;
}
