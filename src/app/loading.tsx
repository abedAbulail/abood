import Image from "next/image";
import "./loading.css";

export default function Loading() {
  return <main className="portfolio-loading" role="status" aria-live="polite">
    <div className="portfolio-loading-content">
      <span className="portfolio-loading-mark"><Image src="/images/brand-portrait.png" width={96} height={96} priority alt="" /></span>
      <p lang="ar" dir="rtl">نُهندس أفكارك لتصبح واقعًا.</p>
      <span className="portfolio-loading-track" aria-hidden="true"><span /></span>
      <span className="portfolio-loading-sr">جارٍ تحميل الصفحة</span>
    </div>
  </main>;
}
