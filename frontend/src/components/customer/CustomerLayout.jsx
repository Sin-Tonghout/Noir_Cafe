import CustomerNavbar from "./CustomerNavbar";
import CustomerFooter from "./CustomerFooter";

export default function CustomerLayout({ children }) {
  return (
    <div className="cn-customer-shell">
      <CustomerNavbar />
      <main className="cn-customer-main">{children}</main>
      <CustomerFooter />
    </div>
  );
}