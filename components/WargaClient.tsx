"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import {
  createWargaAccountAction,
  deleteWargaAccountAction,
  type ActionState,
} from "../lib/actions";
import { formatDateId } from "../lib/format";
import type { SessionUser, WargaAccountItem } from "../lib/types";

const INITIAL: ActionState = { ok: true, message: "" };

export default function WargaClient({
  wargaList,
  currentUser,
}: {
  wargaList: WargaAccountItem[];
  currentUser: SessionUser | null;
}) {
  const [state, action, pending] = useActionState(
    createWargaAccountAction,
    INITIAL,
  );

  if (currentUser?.role !== "PENGELOLA") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0f4c81]" />
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Pendaftaran Akun Warga Dikelola oleh Pengelola PAMSIMAS
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-slate-600">
              Untuk menjaga keakuratan data warga per RT/RW, warga tidak
              mendaftar akun secara mandiri. Hanya{" "}
              <strong>Pengelola PAMSIMAS</strong> yang dapat membuat dan
              mengelola akun warga melalui halaman ini.
            </p>
            {!currentUser ? (
              <Link
                href="/masuk"
                className="inline-block rounded-md bg-[#0f4c81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0a3861]"
              >
                Masuk sebagai Pengelola
              </Link>
            ) : (
              <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs">
                <p className="font-semibold text-slate-900">
                  Akun Anda Aktif: {currentUser.name} ({currentUser.email})
                </p>
                <p className="mt-0.5 text-slate-600">
                  Wilayah: {currentUser.rtRw ?? "-"}
                </p>
                <Link
                  href="/laporan"
                  className="mt-2.5 inline-block rounded-md bg-[#b91c1c] px-3 py-1.5 font-semibold text-white hover:bg-[#991b1b]"
                >
                  Laporkan Kendala Kondisi Air →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Daftarkan Warga */}
      <div className="lg:col-span-5">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserPlus className="h-4 w-4 text-[#0f4c81]" />
            <h2 className="text-sm font-bold text-slate-900">
              Daftarkan Akun Warga Baru
            </h2>
          </div>

          <form action={action} className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap Warga
              </label>
              <input
                name="name"
                required
                placeholder="Contoh: Ibu Rahmawati"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email Login Warga
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="rahmawati@gmail.com"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Wilayah RT / RW
                </label>
                <input
                  name="rtRw"
                  required
                  placeholder="RT 02 / RW 01"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  No. HP / WA (Opsional)
                </label>
                <input
                  name="phone"
                  placeholder="0812-xxxx-xxxx"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kata Sandi Awal (Minimal 6 karakter)
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
              />
            </div>

            {state.message && (
              <div
                className={`rounded-md border px-3 py-2 text-xs font-medium ${
                  state.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-red-200 bg-red-50 text-red-900"
                }`}
              >
                {state.message}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#0f4c81] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0a3861] disabled:opacity-60"
            >
              <UserPlus className="h-3.5 w-3.5" />
              {pending ? "Mendaftarkan..." : "Daftarkan Akun Warga"}
            </button>
          </form>
        </div>
      </div>

      {/* Daftar Akun Warga Terdaftar */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#0f4c81]" />
              <h2 className="text-sm font-bold text-slate-900">
                Daftar Akun Warga Terdaftar ({wargaList.length})
              </h2>
            </div>
          </div>

          {wargaList.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              Belum ada akun warga yang didaftarkan. Gunakan formulir di samping
              untuk menambahkan akun warga pertama.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {wargaList.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-slate-900">{w.name}</p>
                    <p className="font-mono text-xs text-slate-600">{w.email}</p>
                    <p className="text-[11px] text-slate-500">
                      {w.rtRw ?? "-"}
                      {w.phone ? ` · ${w.phone}` : ""} · Terdaftar{" "}
                      {formatDateId(w.createdAt)}
                    </p>
                  </div>

                  <form action={deleteWargaAccountAction}>
                    <input type="hidden" name="userId" value={w.id} />
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
