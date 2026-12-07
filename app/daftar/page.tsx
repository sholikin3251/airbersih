import { RegisterForm } from "../../components/AuthForms";
import Waves from "../../components/reactbits/Waves";

export default function DaftarPage() {
  return (
    <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden rounded-3xl border border-cyan-900/10 bg-gradient-to-br from-white via-cyan-50/60 to-teal-50/80 p-4 sm:p-8">
      <Waves lineColor="rgba(13, 122, 138, 0.14)" />
      <div className="relative z-10 w-full">
        <RegisterForm />
      </div>
    </div>
  );
}
