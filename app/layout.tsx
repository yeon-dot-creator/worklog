import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "인턴 업무일지",
  description: "매일의 업무를 기록하는 개인 업무일지",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
