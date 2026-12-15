"use client";

import { useActionState } from "react";
import Link from "next/link";
import { LogIn, ShieldCheck, User, UserPlus } from "lucide-react";
import {
  demoLoginAction,
  loginAction,
  registerAction,
  type ActionState,
} from "../lib/actions";

const INITIAL: ActionState = { ok: true, message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, INITIAL);

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-lg border border-slate-200 bg-white md:grid-cols-12">
      {/* Left context panel */}
      <div className="flex flex-col justify-between border-b border-slate-200 bg-slate-50 p-6 md:col-span-5 md:border-r md:border-b-0 sm:p-8">
        <div className="space-y-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
            Akses Portal Desa
          </p>
          <h1 className="text-xl font-bold text-slate-900">
            Masuk ke AirBersih
          </h1>
          <p className="text-xs leading-relaxed text-slate-600">
            Pengelola PAMSIMAS dapat mencatat hasil uji pH &amp; kejernihan,
            mengatur jadwal pengurasan tandon, dan menindaklanjuti laporan
            warga.
          </p>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Masuk Cepat Akun Demo
          </p>
          <form action={demoLoginAction}>
            <input type="hidden" name="role" value="PENGELOLA" />
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-[#0f4c81] hover:text-[#0f4c81]"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0f4c81]" />
                Demo Pengelola PAMSIMAS
              </span>
              <span className="font-mono text-[10px] text-slate-400">→</span>
            </button>
          </form>
          <form action={demoLoginAction}>
            <input type="hidden" name="role" value="WARGA" />
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-[#0f4c81] hover:text-[#0f4c81]"
            >
              <span className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-600" />
                Demo Warga Konsumen
              </span>
              <span className="font-mono text-[10px] text-slate-400">→</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right login form */}
      <div className="p-6 md:col-span-7 sm:p-8">
        <h2 className="mb-4 text-sm font-bold text-slate-900">
          Masuk dengan Email &amp; Kata Sandi
        </h2>

        <form action={action} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="nama@airbersih.desa.id"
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

        <p className="mt-5 text-xs text-slate-600">
          Belum memiliki akun?{" "}
          <Link
            href="/daftar"
            className="font-semibold text-[#0f4c81] hover:underline"
          >
            Daftar akun warga
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, INITIAL);

  return (
    <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
      <div className="mb-5 border-b border-slate-100 pb-4">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0f4c81]">
          Registrasi Akun
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Daftar Akun AirBersih
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Daftarkan akun Warga Konsumen atau Pengelola PAMSIMAS desa.
        </p>
      </div>

      <form action={action} className="space-y-3.5 text-sm">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Nama Lengkap
          </label>
          <input
            name="name"
            required
            placeholder="Contoh: Ibu Rahmawati"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Email
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder="warga@desa.id"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Wilayah RT / RW
            </label>
            <input
              name="rtRw"
              placeholder="RT 02 / RW 01"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Peran
            </label>
            <select
              name="role"
              defaultValue="WARGA"
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0f4c81]"
            >
              <option value="WARGA">Warga Konsumen</option>
              <option value="PENGELOLA">Pengelola PAMSIMAS</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Nomor HP / WhatsApp (Opsional)
          </label>
          <input
            name="phone"
            placeholder="0812-xxxx-xxxx"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Kata Sandi (Minimal 6 karakter)
          </label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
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
          <UserPlus className="h-4 w-4" />
          {pending ? "Mendaftarkan..." : "Buat Akun"}
        </button>
      </form>

      <p className="mt-5 text-xs text-slate-600">
        Sudah memiliki akun?{" "}
        <Link
          href="/masuk"
          className="font-semibold text-[#0f4c81] hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
