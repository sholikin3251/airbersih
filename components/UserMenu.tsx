import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";
import { logoutAction } from "../lib/actions";
import { getCurrentUser } from "../lib/auth";

export default async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link
        href="/masuk"
        className="inline-flex items-center gap-1.5 rounded-md bg-[#0f4c81] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0a3861]"
      >
        <LogIn className="h-3.5 w-3.5" />
        Masuk
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 sm:flex">
        <div className="leading-tight">
          <p className="max-w-[150px] truncate text-xs font-semibold text-slate-900">
            {user.name}
          </p>
          <p className="text-[10px] font-medium text-[#0f4c81]">
            {user.role === "PENGELOLA" ? "Pengelola PAMSIMAS" : "Warga Konsumen"}
          </p>
        </div>
      </div>

      <form action={logoutAction}>
        <button
          type="submit"
          title="Keluar"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </form>
    </div>
  );
}
