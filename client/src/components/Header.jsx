import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    navigate("/login", { replace: true });
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Products", path: "/products" },
    ...(loading
      ? []
      : user
        ? [{ name: "Profile", path: "/profile" }]
        : [
            { name: "Login", path: "/login" },
            { name: "Register", path: "/register" },
          ]),
    { name: "Cart", path: "/cart" },
  ];

  const linkStyle = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? "text-yellow-600" : "text-gray-600 hover:text-black"
    }`;

  const handleNavigation = () => setIsOpen(false);

  const handleLogoutClick = async () => {
    await handleLogout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
        {/* Brand */}
        <Link
          to="/"
          onClick={handleNavigation}
          className="text-2xl font-bold tracking-tight text-gray-900"
        >
          Brand<span className="text-yellow-500">.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkStyle}
            >
              {link.name}
            </NavLink>
          ))}

          {!loading && user && (
            <button
              onClick={handleLogoutClick}
              className="text-sm font-medium text-red-500 transition-colors hover:text-red-700"
            >
              Logout
            </button>
          )}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <button className="rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-yellow-500 hover:text-gray-900">
            Enquire <span className="ml-1">↗</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-900 transition hover:bg-gray-100 md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 7h16M4 12h16M4 17h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`overflow-hidden border-t border-gray-100 bg-white transition-all duration-300 md:hidden ${
          isOpen
            ? "max-h-[500px] opacity-100"
            : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-1 px-5 py-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-yellow-50 text-yellow-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-black"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}

          {!loading && user && (
            <button
              onClick={handleLogoutClick}
              className="mt-2 rounded-lg px-4 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50"
            >
              Logout
            </button>
          )}

          <button className="mt-3 rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-yellow-500 hover:text-gray-900">
            Enquire ↗
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
