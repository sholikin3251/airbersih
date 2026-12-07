import Link from "next/link";
import { LogIn, LogOut, ShieldCheck, User } from "lucide-react";
import { demoLoginAction, logoutAction } from "../lib/actions";
import { getCurrentUser } from "../lib/auth";

export default async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <form action={demoLoginAction} className="hidden sm:block">
          <input type="hidden" name="role" value="PENGELOLA" />
          <button
            type="submit"
            className="cursor-pointer rounded-full border border-teal-700/20 bg-teal-50/90 px-3 py-1.5 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
          >
            Demo Pengelola
          </button>
        </form>
        <form action={demoLoginAction} className="hidden sm:block">
          <input type="hidden" name="role" value="WARGA" />
          <button
            type="submit"
            className="cursor-pointer rounded-full border border-cyan-700/20 bg-cyan-50/90 px-3 py-1.5 text-xs font-semibold text-cyan-900 transition hover:bg-cyan-100"
          >
            Demo Warga
          </button>
        </form>
        <Link
          href="/masuk"
          className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800"
        >
          <LogIn className="h-3.5 w-3.5" />
          Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 rounded-full border border-teal-900/10 bg-white/90 px-3 py-1 shadow-xs">
        {user.role === "PENGELOLA" ? (
          <ShieldCheck className="h-4 w-4 text-teal-700" />
        ) : (
          <User className="h-4 w-4 text-cyan-700" />
        )}
        <div className="leading-tight">
          <p className="max-w-[130px] truncate text-xs font-semibold text-slate-900">
            {user.name}
          </p>
          <p className="text-[10px] font-medium text-teal-700">
            {user.role === "PENGELOLA" ? "Pengelola PAMSIMAS" : "Warga Konsumen"}
          </p>
        </div>
      </div>

      <form action={demoLoginAction} className="hidden md:block">
        <input
          type="hidden"
          name="role"
          value={user.role === "PENGELOLA" ? "WARGA" : "PENGELOLA"}
        />
        <button
          type="submit"
          title="Ganti peran demo"
          className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:border-teal-600/30 hover:text-teal-800"
        >
          Ganti ke {user.role === "PENGELOLA" ? "Warga" : "Pengelola"}
        </button>
      </form>

      <form action={logoutAction}>
        <button
          type="submit"
          title="Keluar"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </form>
    </div>
  );
}
