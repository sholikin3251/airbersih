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
import SpotlightCard from "./reactbits/SpotlightCard";

const INITIAL: ActionState = { ok: true, message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, INITIAL);

  return (
    <SpotlightCard className="mx-auto w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 space-y-1 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Masuk ke AirBersih</h1>
        <p className="text-xs text-slate-600">
          Gunakan akun Pengelola PAMSIMAS atau Warga Konsumen desa.
        </p>
      </div>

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
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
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
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
          />
        </div>

        {state.message && (
          <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          {pending ? "Memproses..." : "Masuk"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        <span>atau Masuk Cepat Demo</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <form action={demoLoginAction}>
          <input type="hidden" name="role" value="PENGELOLA" />
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-teal-700/20 bg-teal-50 px-3 py-2.5 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
          >
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            Demo Pengelola
          </button>
        </form>
        <form action={demoLoginAction}>
          <input type="hidden" name="role" value="WARGA" />
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-700/20 bg-cyan-50 px-3 py-2.5 text-xs font-semibold text-cyan-900 transition hover:bg-cyan-100"
          >
            <User className="h-4 w-4 text-cyan-700" />
            Demo Warga
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-xs text-slate-600">
        Belum punya akun?{" "}
        <Link
          href="/daftar"
          className="font-semibold text-teal-700 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </SpotlightCard>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, INITIAL);

  return (
    <SpotlightCard className="mx-auto w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 space-y-1 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Daftar Akun Warga</h1>
        <p className="text-xs text-slate-600">
          Pantau kualitas air dan kirim laporan kendala pasokan desa.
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
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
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
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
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
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Peran
            </label>
            <select
              name="role"
              defaultValue="WARGA"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-600"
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
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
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
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-teal-600"
          />
        </div>

        {state.message && (
          <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" />
          {pending ? "Mendaftarkan..." : "Buat Akun"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-600">
        Sudah memiliki akun?{" "}
        <Link
          href="/masuk"
          className="font-semibold text-teal-700 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </SpotlightCard>
  );
}

