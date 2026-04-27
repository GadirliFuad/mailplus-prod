export default function Home() {
  return (
    <div className="bg-white min-h-screen">
      {/* ===== NAVBAR ===== */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
                MailPlus
              </h2>
            </div>

            {/* Center Navigation - Desktop Only */}
            <div className="hidden md:flex items-center gap-10">
              <a 
                href="#features" 
                className="text-gray-700 hover:text-blue-600 font-semibold transition duration-200"
              >
                Üstünlüklər
              </a>
              <a 
                href="#how-it-works" 
                className="text-gray-700 hover:text-blue-600 font-semibold transition duration-200"
              >
                Necə İşləyir?
              </a>
              <a 
                href="#contact" 
                className="text-gray-700 hover:text-blue-600 font-semibold transition duration-200"
              >
                Əlaqə
              </a>
            </div>

            {/* Right Side Buttons */}
            <div className="flex items-center gap-3 sm:gap-4">
              <a
                href="/admin/login"
                className="px-4 py-2 text-gray-700 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 font-bold transition duration-200"
              >
                Giriş
              </a>
              <a
                href="/admin/login"
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg hover:scale-105 font-bold transition duration-200 transform"
              >
                Pulsuz Başla
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section className="relative pt-24 pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center">
          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-black text-gray-900 mb-8 leading-tight">
            Müştərilərinizlə Əlaqə Qurmağın
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800">
              Ən Ağıllı Yolu
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed font-medium">
            E-poçt kampaniyalarınızı tək bir paneldən idarə edin, komandanızı cəlb edin və nəticələri real vaxtda izləyin. Heç bir texniki bilik tələb olunmur.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
            <a
              href="/admin/login"
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-2xl font-bold text-lg transition duration-300 transform hover:scale-105"
            >
              🚀 Platformaya Qoşul
            </a>
            <button className="px-8 py-4 border-3 border-gray-400 text-gray-900 rounded-lg hover:bg-gray-50 hover:border-gray-600 font-bold text-lg transition duration-200">
              ▶ Sistemi İzlə
            </button>
          </div>

          {/* Dashboard Mockup */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-3xl blur-2xl opacity-25 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 rounded-3xl h-96 md:h-[500px] flex items-center justify-center shadow-2xl border-2 border-gray-200 overflow-hidden">
              <div className="text-center">
                <div className="text-7xl mb-6 animate-bounce">📊</div>
                <p className="text-xl font-bold text-gray-800">Dashboard Mockup</p>
                <p className="text-gray-600 mt-2">Şirkətinizin kampaniya istatistikası burada göstəriləcəkdir</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SOCIAL PROOF ===== */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto bg-gradient-to-r from-gray-100 to-gray-50 rounded-3xl p-12 text-center border border-gray-200">
          <p className="text-lg md:text-xl font-bold text-gray-800 mb-12">
            🏆 Artıq 50+ şirkət öz e-poçt marketinqini bizə həvalə edir
          </p>

          {/* Company Logos */}
          <div className="flex flex-wrap justify-center items-center gap-6 md:gap-8">
            {[
              { emoji: "🏢", name: "Şirkət 1" },
              { emoji: "💼", name: "Şirkət 2" },
              { emoji: "🎯", name: "Şirkət 3" },
              { emoji: "📈", name: "Şirkət 4" },
              { emoji: "🌟", name: "Şirkət 5" },
            ].map((company, index) => (
              <div
                key={index}
                className="w-28 h-28 bg-white rounded-2xl flex flex-col items-center justify-center shadow-md hover:shadow-xl transition duration-300 transform hover:scale-110 border border-gray-200"
              >
                <div className="text-5xl mb-2">{company.emoji}</div>
                <p className="text-xs text-gray-600 font-semibold">{company.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-5xl font-black text-center text-gray-900 mb-20">Niyə Biz?</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Feature 1 */}
          <div className="group relative p-10 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl hover:shadow-2xl transition duration-300 transform hover:-translate-y-2 border-2 border-blue-200">
            <div className="text-7xl mb-6 group-hover:scale-125 transition duration-300">⚡</div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Sürətli Göndərim</h3>
            <p className="text-gray-700 text-lg leading-relaxed">
              Spam riski olmadan birbaşa müştərilərinizin inboxa çatdırılma. Maksimum açılma rates.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="group relative p-10 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl hover:shadow-2xl transition duration-300 transform hover:-translate-y-2 border-2 border-purple-200">
            <div className="text-7xl mb-6 group-hover:scale-125 transition duration-300">👥</div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Komanda İdarəetməsi</h3>
            <p className="text-gray-700 text-lg leading-relaxed">
              İşçilərinizi əlavə edin və limitlər təyin edin. Hər üzvün fəaliyyətini izləyin.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="group relative p-10 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl hover:shadow-2xl transition duration-300 transform hover:-translate-y-2 border-2 border-green-200">
            <div className="text-7xl mb-6 group-hover:scale-125 transition duration-300">📊</div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Şəffaf Statistika</h3>
            <p className="text-gray-700 text-lg leading-relaxed">
              Kampaniyanın nəticələrini real vaxtda izləyin. Detalı hesabatlar əl altında.
            </p>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-5xl font-black text-center text-gray-900 mb-20">Necə İşləyir?</h2>

        <div className="flex flex-col md:flex-row items-stretch justify-between gap-8">
          {/* Step 1 */}
          <div className="flex-1 text-center group">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-full flex items-center justify-center text-5xl font-black mx-auto mb-8 shadow-lg group-hover:shadow-2xl transition duration-300 transform group-hover:scale-110">
              1
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Qeydiyyat</h3>
            <p className="text-gray-700 text-lg leading-relaxed">
              Şirkət hesabınızı bir dəqiqədə yaradın. Emailiniz və şirkət adını daxil edin.
            </p>
          </div>

          <div className="hidden md:flex items-center justify-center text-5xl text-gray-300 font-bold">→</div>

          {/* Step 2 */}
          <div className="flex-1 text-center group">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-full flex items-center justify-center text-5xl font-black mx-auto mb-8 shadow-lg group-hover:shadow-2xl transition duration-300 transform group-hover:scale-110">
              2
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Baza</h3>
            <p className="text-gray-700 text-lg leading-relaxed">
              Müştərilərinizi əlavə edin. CSV-dən import edin yaxud sadəcə forma doldurun.
            </p>
          </div>

          <div className="hidden md:flex items-center justify-center text-5xl text-gray-300 font-bold">→</div>

          {/* Step 3 */}
          <div className="flex-1 text-center group">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-full flex items-center justify-center text-5xl font-black mx-auto mb-8 shadow-lg group-hover:shadow-2xl transition duration-300 transform group-hover:scale-110">
              3
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Uçuş</h3>
            <p className="text-gray-700 text-lg leading-relaxed">
              Kampaniyanızı yaradın və tək kliklə göndərin. Gerisi artıq bizim işimiz.
            </p>
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-3xl p-16 sm:p-20 text-center shadow-2xl border border-gray-700">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-8 leading-tight">
            Rəqibləriniz artıq müştəriləri ilə əlaqədədir.
          </h2>
          <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Bəs siz nəyi gözləyirsiniz? İndi qeydiyyatdan keçin və fərqi hiss edin.
          </p>
          <a
            href="/admin/login"
            className="inline-block px-10 py-5 bg-white text-gray-900 rounded-xl hover:bg-gray-100 hover:shadow-2xl font-bold text-lg transition duration-300 transform hover:scale-110"
          >
            ✨ İndi Platformaya Qoşul
          </a>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-gradient-to-b from-gray-50 to-gray-100 border-t-2 border-gray-200 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            {/* Brand */}
            <div>
              <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800 mb-4">
                MailPlus
              </h3>
              <p className="text-gray-700 font-semibold text-lg">
                Modern e-poçt marketing platforması
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-bold text-gray-900 mb-6 text-lg">Bağlantılar</h4>
              <ul className="space-y-3">
                <li>
                  <a href="#features" className="text-gray-700 hover:text-blue-600 font-semibold transition duration-200">
                    Üstünlüklər
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-700 hover:text-blue-600 font-semibold transition duration-200">
                    Necə İşləyir?
                  </a>
                </li>
                <li>
                  <a href="#contact" className="text-gray-700 hover:text-blue-600 font-semibold transition duration-200">
                    Əlaqə
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold text-gray-900 mb-6 text-lg">Əlaqə</h4>
              <p className="text-gray-700 font-semibold text-lg">
                📧 info@creads.az
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t-2 border-gray-300 pt-8 text-center">
            <p className="text-gray-700 font-semibold">
              © 2026 MailPlus. Bütün hüquqlar qorunur.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
