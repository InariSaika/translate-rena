import "./styles.css";

export const metadata = {
  title: "翻译作品集",
  description: "个人翻译作品集，按类别展示翻译作品。",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
