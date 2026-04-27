export default function Home() {
  return (
    <div className="bg-white min-h-screen">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <h2 className="text-2xl font-bold text-gray-900">MailPlus</h2>
            </div>

            {/* Center Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-700 hover:text-gray-900 font-medium">
                Üstünlüklər
              </a>
              <a href="#how-it-works" className="text-gray-700 hover:text-gray-900 font-medium">
                Necə İşləyir?
              </a>
              <a href="#contact" className="text-gray-700 hover:text-gray-900 font-medium">
                Əlaqə
              </a>
            </div>

            {/* Right Side Buttons */}
            <div className="flex items-center gap-4">
              <a
                href="/admin/login"
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition"
              >
                Giriş
              </a>
              <a
                href="/admin/login"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition"
              >
                Pulsuz Başla
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Müştərilərinizlə Əlaqə Qurmağın
            <span className="text-blue-600"> Ən Ağıllı Yolu</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            E-poçt kampaniyalarınızı tək bir paneldən idarə edin, komandanızı cəlb edin və nəticələri real vaxtda izləyin. Heç bir texniki bilik tələb olunmur.
          </p>

          {/* Hero Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <a
              href="/admin/login"
              className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-lg transition transform hover:scale-105"
            >
              Platformaya Qoşul
            </a>
            <button className="px-8 py-4 border-2 border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 font-bold text-lg transition">
              Sistemi İzlə
            </button>
          </div>

          {/* Hero Mockup Placeholder */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl blur-3xl opacity-20"></div>
            <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl h-96 flex items-center justify-center shadow-2xl border border-gray-200">
              <div className="text-center">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-gray-600 font-semibold text-lg">Dashboard Mockup</p>
                <p className="text-gray-500">Şirkətinizin kampaniya istatistikası burada göstəriləcəkdir</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-100 rounded-3xl mx-4 sm:mx-6 lg:mx-8 mb-20">
        <div className="text-center mb-12">
          <p className="text-lg font-semibold text-gray-700">
            🚀 Artıq 50+ şirkət öz e-poçt marketinqini bizə həvalə edir
          </p>
        </div>

        {/* Company Logos */}
        <div className="flex flex-wrap justify-center items-center gap-8">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="w-24 h-24 bg-white rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition"
            >
              <div className="text-3xl">
                {item === 1 && "🏢"}
                {item === 2 && "💼"}
                {item === 3 && "🎯"}
                {item === 4 && "📈"}
                {item === 5 && "🌟"}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Niyə Biz?</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl hover:shadow-xl transition transform hover:scale-105">
            <div className="text-5xl mb-4">⚡</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Sürətli Göndərim</h3>
            <p className="text-gray-700">
              Spam riski olmadan birbaşa müştərilərinizin inboxa çatdırılma. Maksimum açılma rates.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-8 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl hover:shadow-xl transition transform hover:scale-105">
            <div className="text-5xl mb-4">👥</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Komanda İdarəetməsi</h3>
            <p className="text-gray-700">
              İşçilərinizi əlavə edin və limitlər təyin edin. Hər üzvün fəaliyyətini izləyin.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-8 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl hover:shadow-xl transition transform hover:scale-105">
            <div className="text-5xl mb-4">📊</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Şəffaf Statistika</h3>
            <p className="text-gray-700">
              Kampaniyanın nəticələrini real vaxtda izləyin. Detalı hesabatlar əl altında.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Necə İşləyir?</h2>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Step 1 */}
          <div className="flex-1 text-center">
            <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
              1
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Qeydiyyat</h3>
            <p className="text-gray-600">
              Şirkət hesabınızı bir dəqiqədə yaradın. Emailiniz və şirkət adını daxil edin.
            </p>
          </div>

          <div className="hidden md:block text-4xl text-gray-300">→</div>

          {/* Step 2 */}
          <div className="flex-1 text-center">
            <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
              2
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Baza</h3>
            <p className="text-gray-600">
              Müştərilərinizi əlavə edin. CSV-dən import edin yaxud sadəcə forma doldurun.
            </p>
          </div>

          <div className="hidden md:block text-4xl text-gray-300">→</div>

          {/* Step 3 */}
          <div className="flex-1 text-center">
            <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
              3
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Uçuş</h3>
            <p className="text-gray-600">
              Kampaniyanızı yaradın və tək kliklə göndərin. Gerisi artıq bizim işimiz.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto my-20">
        <div className="bg-gray-900 rounded-3xl p-12 sm:p-16 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Rəqibləriniz artıq müştəriləri ilə əlaqədədir.
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Bəs siz nəyi gözləyirsiniz? İndi qeydiyyatdan keçin və fərqi hiss edin.
          </p>
          <a
            href="/admin/login"
            className="inline-block px-8 py-4 bg-white text-gray-900 rounded-lg hover:bg-gray-100 font-bold text-lg transition transform hover:scale-105"
          >
            İndi Platformaya Qoşul
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">MailPlus</h3>
              <p className="text-gray-600">Modern e-poçt marketing platforması</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Bağlantılar</h4>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#features" className="hover:text-gray-900">Üstünlüklər</a></li>
                <li><a href="#how-it-works" className="hover:text-gray-900">Necə İşləyir?</a></li>
                <li><a href="#contact" className="hover:text-gray-900">Əlaqə</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Əlaqə</h4>
              <p className="text-gray-600">info@mailplus.az</p>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-8 text-center text-gray-600">
            <p>© 2026 MailPlus. Bütün hüquqlar qorunur.</p>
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
