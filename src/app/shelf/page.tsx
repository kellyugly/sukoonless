import type { Metadata } from "next";
import { MovedTo } from "@/components/MovedTo";

export const metadata: Metadata = {
  title: "Bookshelf & podcasts",
  robots: { index: false },
};

/** Books & podcasts now live as a tab inside Reads. Old links land here and move on. */
export default function ShelfPage() {
  return <MovedTo href="/reads/?tab=books" label="Books & podcasts are now a tab in Reads" />;
}
