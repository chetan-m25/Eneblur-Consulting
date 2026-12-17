import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070d19] text-[#94a3b8]">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Link
          to="/"
          className="w-fit font-medium text-[#f8fafc] transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          Eneblur Consulting
        </Link>
        <span>© {new Date().getFullYear()} Eneblur Consulting</span>
      </div>
    </footer>
  );
}

export default Footer;