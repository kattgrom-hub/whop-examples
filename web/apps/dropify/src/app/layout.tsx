import type { Metadata } from "next";
import Script from "next/script";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartContext";
import WhopRouteTracking from "@/components/WhopRouteTracking";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Whop can append a payment client_secret to off-site return URLs.
  // Keep it out of referrers to scripts, assets and outbound links.
  referrer: "no-referrer",
  title: "Kattassie — Digital Creator Kits",
  description:
    "Explore Coastal Creator Toolkit and Viral Gold Video Kit. Digital resources for lifestyle creators and short-form storytellers, A$29.99 each.",
};

const whopPixel = `!function(w,d,s,u,n,a,b){if(w[n])return;a=w[n]={q:[],t:+new Date,s:[],o:u,track:function(){a.q.push([+new Date].concat([].slice.call(arguments)))},setScope:function(){a.s=[].slice.call(arguments).filter(function(x){return typeof x==="string"});a.q.push([+new Date,"setScope"].concat(a.s))},scope:function(){var c=[].slice.call(arguments);return{track:function(){a.q.push([+new Date].concat([].slice.call(arguments)).concat([{__scope:c}]))}}}};b=d.createElement(s);b.async=1;b.src=u+"/s.js";d.getElementsByTagName(s)[0].parentNode.insertBefore(b,d.getElementsByTagName(s)[0])}(window,document,"script","https://t.whop.tw","whop");
whop.setScope("biz_wwoyw0X0TDV6Zx");
whop.track("page");`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script id="whop-pixel" strategy="beforeInteractive">
          {whopPixel}
        </Script>
      </head>
      <body className={`${inter.variable} antialiased`}>
        <CartProvider>
          <WhopRouteTracking />
          <Navbar />
          <main className="min-h-screen">
            {children}
            <footer style={{ padding: 16, textAlign: "center" }}>
              <a href="/wallet">Wallet balance</a>
            </footer>
          </main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
