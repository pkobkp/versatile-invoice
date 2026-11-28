
const projectModules = [
  {
    number: "01",
    title: "Buat Invoice",
    description: "Membuat nota penjualan dengan format perusahaan.",
    status: "Akan dikembangkan",
  },
  {
    number: "02",
    title: "Riwayat Invoice",
    description: "Mencari dan melihat invoice yang telah dibuat.",
    status: "Akan dikembangkan",
  },
  {
    number: "03",
    title: "Customer",
    description: "Menyimpan dan mengelola informasi pelanggan.",
    status: "Akan dikembangkan",
  },
  {
    number: "04",
    title: "Pengaturan",
    description: "Mengatur profil perusahaan dan pengguna aplikasi.",
    status: "Akan dikembangkan",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100 px-5 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Versatile Packing Supplier
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Versatile Invoice
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Sistem pembuatan dan pengelolaan invoice penjualan.
            </p>
          </div>

          <div className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
            Project Foundation
          </div>
        </header>

        <section className="mt-10 rounded-2xl bg-slate-900 p-7 text-white shadow-sm sm:p-10">
          <p className="text-sm font-medium text-blue-300">
            MILESTONE 1
          </p>

          <h2 className="mt-3 max-w-2xl text-2xl font-bold sm:text-3xl">
            Fondasi aplikasi berhasil disiapkan.
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Versatile Invoice dikembangkan untuk membantu proses
            pembuatan, penyimpanan, pencarian, dan pencetakan
            invoice penjualan secara terpusat.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-xs font-medium">
            <span className="rounded-lg bg-white/10 px-3 py-2">
              Next.js
            </span>
            <span className="rounded-lg bg-white/10 px-3 py-2">
              TypeScript
            </span>
            <span className="rounded-lg bg-white/10 px-3 py-2">
              Tailwind CSS
            </span>
            <span className="rounded-lg bg-white/10 px-3 py-2">
              App Router
            </span>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Modul aplikasi</h2>
            <p className="mt-1 text-sm text-slate-500">
              Gambaran modul yang akan dikembangkan pada milestone
              berikutnya.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {projectModules.map((item) => (
              <article
                key={item.number}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold text-blue-700">
                    {item.number}
                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
                    {item.status}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          Versatile Invoice · Versatile Packing Supplier
        </footer>
      </div>
    </main>
  );
}
