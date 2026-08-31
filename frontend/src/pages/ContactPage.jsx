import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, MessageSquare, Send, Sparkles, Navigation, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast('Pesan Anda berhasil terkirim! Tim Syafa Salad akan segera merespon.', 'success');
    setForm({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header Banner - Colorful Joyful Gradient */}
      <div className="bg-gradient-to-r from-emerald-600 via-brand-600 via-amber-500 to-rose-500 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden text-center space-y-4">
        
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-4 py-1.5 rounded-full text-xs font-black shadow relative z-10">
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span>HUBUNGI KAMI KAPAN SAJA</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight relative z-10">
          Kontak & Outlet Resmi <span className="underline decoration-amber-300 underline-offset-4">Semarang</span> 📞
        </h1>

        <p className="text-xs sm:text-base text-emerald-50 max-w-2xl mx-auto font-semibold leading-relaxed relative z-10">
          Punya pertanyaan seputar pesanan, pesanan acara/event, atau konfirmasi pengiriman? Kami siap melayani dengan cepat & ramah!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Contact Information Cards */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-gradient-to-br from-emerald-100/90 via-white to-emerald-50 p-6 sm:p-8 rounded-3xl border border-emerald-200 shadow-md space-y-4">
            <h3 className="font-black text-slate-900 text-xl border-b border-emerald-200 pb-3 flex items-center space-x-2">
              <MapPin className="w-6 h-6 text-emerald-600" />
              <span>Lokasi Outlet Utama</span>
            </h3>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 font-semibold">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-black text-slate-900 block">Alamat Outlet:</span>
                  <span className="text-slate-600">Jl. Kalialang Lama II Rt.04.Rw.01 No. 17, Kelurahan Sukorejo, Kecamatan Gunung Pati, Kota Semarang, Jawa Tengah</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-black text-slate-900 block">WhatsApp Hotline:</span>
                  <span className="text-emerald-700 font-black">0877-6492-8528</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-xl bg-pink-500 text-white flex items-center justify-center shrink-0 shadow">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-black text-slate-900 block">Jam Operasional:</span>
                  <span className="text-slate-600">Setiap Hari 08:00 - 21:00 WIB</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="https://wa.me/6287764928528"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-amber-500 hover:from-emerald-700 hover:to-amber-600 text-white font-black text-xs rounded-2xl shadow-lg hover:shadow-xl transition transform hover:scale-102 flex items-center justify-center space-x-2"
              >
                <Navigation className="w-4 h-4 text-amber-200" />
                <span>Chat Langsung via WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-100/90 via-white to-amber-50 p-6 rounded-3xl border border-amber-200 shadow-md space-y-2">
            <h4 className="font-black text-slate-900 text-base flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Layanan Pesanan Event & Acara</span>
            </h4>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Menerima pesanan partai besar untuk konsumsi rapat, seminar sekolah/kampus, ulang tahun, dan berbagai event dengan penawaran diskon spesial.
            </p>
          </div>

        </div>

        {/* Right Side: Message Form */}
        <div className="lg:col-span-7 bg-white/95 backdrop-blur p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xl space-y-6">
          <div>
            <h3 className="font-black text-slate-900 text-2xl">Kirim Pesan Atau Saran</h3>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              Isi formulir di bawah ini untuk kritik, saran, atau pertanyaan khusus.
            </p>
          </div>

          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center space-y-3 text-emerald-900">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h4 className="font-black text-lg">Pesan Terkirim!</h4>
              <p className="text-xs font-semibold">Terima kasih atas saran & masukan Anda. Kami akan segera menghubungi Anda kembali.</p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow"
              >
                Kirim Pesan Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-black text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Anda..."
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-black text-slate-700 mb-1">Nomor WhatsApp / HP</label>
                  <input
                    type="text"
                    required
                    placeholder="0877..."
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-slate-700 mb-1">Alamat Email (Opsional)</label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-black text-slate-700 mb-1">Pesan / Pertanyaan Anda</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Tuliskan pertanyaan atau saran Anda untuk Syafa Salad..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-emerald-600 via-brand-600 to-amber-500 hover:from-emerald-700 hover:to-amber-600 text-white font-black text-sm rounded-2xl shadow-lg hover:shadow-xl transition transform hover:scale-101 flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Pesan Sekarang</span>
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
}
