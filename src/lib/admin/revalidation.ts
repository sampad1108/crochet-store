import { revalidatePath } from "next/cache";

export function revalidateStorefront() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");
  revalidatePath("/bouquet-studio");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/faqs");
}
