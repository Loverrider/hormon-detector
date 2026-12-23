import { redirect } from "next/navigation";

/** Non c'è una vetrina pubblica: chi arriva qui va all'app, e proxy.ts manda al login chi non è dentro. */
export default function Home() {
  redirect("/app");
}
