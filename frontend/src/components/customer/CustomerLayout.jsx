import AnnouncementBar from "./AnnouncementBar";
import CustomerNavbar from "./CustomerNavbar";
import CustomerFooter from "./CustomerFooter";

export default function CustomerLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <AnnouncementBar />
      <CustomerNavbar />
      <main className="flex-grow-1">{children}</main>
      <CustomerFooter />
    </div>
  );
}