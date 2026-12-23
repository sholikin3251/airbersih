"use client";

import { useActionState } from "react";
import { LogIn, ShieldCheck, Users } from "lucide-react";
import { loginAction, type ActionState } from "../lib/actions";

const INITIAL: ActionState = { ok: true, message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, INITIAL);

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-lg border border-slate-200 bg-white md:grid-cols-12">
      {/* Left role explanation panel */}
      <div className="flex flex-col justify-between border-b border-slate-200 bg-slate-50 p-6 md:col-span-5 md:border-r md:border-b-0 sm:p-8">
        <div className="space-y-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
              Akses Portal AirBersih
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              Masuk ke Sistem
            </h1>
          </div>

          <div className="space-y-3 text-xs text-slate-600">
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <p className="flex items-center gap-1.5 font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#0f4c81]" />
                Pengelola PAMSIMAS
              </p>
              <p className="mt-1 leading-relaxed">
                Mengelola titik sumber air, mencatat hasil cek kualitas air,
                mengatur jadwal pengurasan tandon, menindaklanjuti laporan, dan
                mendaftarkan akun warga.
              </p>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-3">
              <p className="flex items-center gap-1.5 font-bold text-slate-900">
                <Users className="h-4 w-4 text-slate-700" />
                Warga Konsumen
              </p>
              <p className="mt-1 leading-relaxed">
                Akun warga didaftarkan langsung oleh Pengelola PAMSIMAS. Setelah
                masuk, warga dapat memantau kualitas air, jadwal pengurasan, dan
                mengirim laporan kendala.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-200 pt-4 text-[11px] text-slate-500">
          Belum punya akun warga? Silakan hubungi Pengelola PAMSIMAS desa untuk
          didaftarkan melalui menu <strong>Akun Warga</strong>.
        </p>
      </div>

      {/* Right login form */}
      <div className="flex flex-col justify-center p-6 md:col-span-7 sm:p-8">
        <h2 className="mb-1 text-base font-bold text-slate-900">
          Masuk dengan Email &amp; Kata Sandi
        </h2>
        <p className="mb-5 text-xs text-slate-500">
          Masukkan email dan kata sandi akun Pengelola atau Warga Anda.
        </p>

        <form action={action} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="contoh: admin@gmail.com"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kata Sandi
            </label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
            />
          </div>

          {state.message && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
              {state.message}
            </div>
          )}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#0f4c81] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0a3861] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {pending ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
