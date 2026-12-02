import Link from "next/link";
import { ArrowLeft, ArrowRight, LogIn } from "lucide-react";
import { image, url, type Lang } from "@/lib/content";
import { Photo } from "../ui";

export function StaffLogin({ lang }: { lang: Lang }) {
  const malay = lang === "ms";
  const other = malay ? "en" : "ms";

  return (
    <div className="staff-login" lang={malay ? "ms-MY" : "en-MY"}>
      <div className="staff-login-content">
        <header className="staff-login-top">
          <Link className="wordmark staff-login-brand" href={url("/", lang)}>
            <span>HS BRIGHT</span>
            <small>{malay ? "BUTIK PENGANTIN" : "BRIDAL BOUTIQUE"}</small>
          </Link>
          <Link
            href={url("/staff/login", other)}
            lang={other}
            className="staff-login-language"
          >
            {malay ? "English" : "Bahasa Malaysia"}
          </Link>
        </header>
        <main className="staff-login-panel">
          <h1>{malay ? "Log masuk kakitangan" : "Staff sign-in"}</h1>
          <p id="staff-demo-sign-in">
            {malay
              ? "Log masuk Google disimulasikan. Teruskan untuk membuka papan pemuka dengan profil kakitangan contoh."
              : "This Google sign-in is simulated. Continue to open the dashboard with a sample staff profile."}
          </p>
          <Link
            href={url("/staff", lang)}
            className="staff-login-continue"
            aria-describedby="staff-demo-sign-in"
          >
            <LogIn size={19} aria-hidden="true" />
            <span>
              {malay ? "Teruskan dengan Google" : "Continue with Google"}
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href={url("/", lang)} className="staff-login-back">
            <ArrowLeft size={16} aria-hidden="true" />
            {malay ? "Kembali ke butik" : "Back to boutique"}
          </Link>
        </main>
      </div>
      <div className="staff-login-photo" aria-hidden="true">
        <Photo
          src={image("nikah")}
          alt=""
          priority
          sizes="(max-width: 680px) 100vw, 44vw"
        />
      </div>
    </div>
  );
}
