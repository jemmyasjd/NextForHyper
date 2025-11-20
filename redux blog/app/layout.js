'use client'
import { Provider } from "react-redux";
import "./globals.css";
import store from "../store/store"
import { ToastContainer } from "react-toastify";


export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Provider store={store}> {children}<ToastContainer/></Provider>
      </body>
    </html>
  );
}
