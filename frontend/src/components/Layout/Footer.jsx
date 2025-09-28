import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Youtube } from 'lucide-react';

const Footer = () => {

  return (
    <footer className="bg-gray-900 text-white relative overflow-hidden site-footer">
      {/* Gradient Overlay for Premium Look */}
      <div className="absolute inset-0 bg-gradient-to-r from-green-700/10 via-transparent to-green-700/10 pointer-events-none" />

      <div className="container mx-auto px-8 py-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16">

          {/* Logo & Info */}
          <div className="md:col-span-2 animate-fade-in-up">
            <h3 className="text-2xl font-bold mb-6 text-green-600">
              Sindh Agriculture University
            </h3>
            <p className="text-gray-400 text-base leading-relaxed max-w-lg mb-8">
              Advancing knowledge and innovation in agriculture since 1977.
              Based in Tandojam, Sindh, Pakistan.
            </p>

            {/* Contact Info */}
            <div className="space-y-4 text-base">
              <div className="flex items-center gap-3 text-white hover:text-green-400 transition-all duration-300">
                <MapPin size={20} />
                <span>Tandojam, Hyderabad, Sindh 70060</span>
              </div>
              <div className="flex items-center gap-3 text-white hover:text-green-400 transition-all duration-300">
                <Phone size={20} />
                <span>+92-22-2765870</span>
              </div>
              <div className="flex items-center gap-3 text-white hover:text-green-400 transition-all duration-300">
                <Mail size={20} />
                <span>info@sau.edu.pk</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="animate-fade-in-up delay-150">
            <h4 className="text-xl font-semibold mb-6 border-b border-green-600 pb-2 inline-block">
              Quick Links
            </h4>
            <ul className="space-y-4 text-base">
              {[
                { name: "Campus Map", to: "/campus-map" },
                { name: "About University", to: "/about" },
                { name: "Contact Us", to: "/contact" },
              ].map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.to}
                    className="focus:outline-none"
                  >
                    <span 
                    className="text-white hover:text-green-400 relative transition-all after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-green-400 hover:after:w-full after:transition-all after:duration-300">{link.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://sau.edu.pk"
                  target="_blank"
                  rel="noreferrer"
                  className="focus:outline-none"
                  >
                 <span className="text-white hover:text-green-400 relative transition-all after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-green-400 hover:after:w-full after:transition-all after:duration-300"
                > Official Website </span>
                </a>
              </li>
              <li>
                <a
                  href="https://sau.edu.pk/admissions"
                  target="_blank"
                  rel="noreferrer"
                  className="focus:outline-none"
                >
                  <span  className="text-white hover:text-green-400 relative transition-all after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-green-400 hover:after:w-full after:transition-all after:duration-300">Admissions</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Faculties - single column layout */}
          <div className="animate-fade-in-up delay-300">
            <h4 className="text-xl font-semibold mb-6 border-b border-green-600 pb-2 inline-block">
              Faculties
            </h4>
            <ul className="space-y-4 text-base">
              {["Agricultural Social Sciences", "Agricultural Engineering and Technology", "Animal Husbandry and Veterinary Sciences", "Crop Protection", "Crop Production"].map((faculty, idx) => (
                <li key={`${faculty}-${idx}`}>
                  <a
                    href="https://sau.edu.pk/faculties/"
                    target="_blank"
                    rel="noreferrer"
                    className="focus:outline-none"
                  >
                    <span className="text-white hover:text-green-400 relative transition-all after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-green-400 hover:after:w-full after:transition-all after:duration-300 cursor-pointer">
                      {faculty}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-16 mb-7 pt-8 flex flex-col items-center text-center gap-6 animate-fade-in-up delay-500">

          {/* Social Media */}
          <div className="flex items-center gap-4 mt-10 mb-8">
            <span className="text-gray-400 text-base">Follow us:</span>
            <div className="flex gap-4">
              <a
                href="https://www.facebook.com/SAU.Tandojam.Official/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 hover:scale-110 transition-transform duration-300 shadow-lg"
                title="Facebook"
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://www.linkedin.com/school/sindh-agriculture-university-tandojam/?originalSubdomain=pk"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 hover:scale-110 transition-transform duration-300 shadow-lg"
                title="LinkedIn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
              <a
                href="https://twitter.com/sau_official"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 hover:scale-110 transition-transform duration-300 shadow-lg"
                title="Twitter"
              >
                <Twitter size={18} />
              </a>
              <a
                href="https://www.youtube.com/channel/UCl1GAhNTW7qz5DjN3OShXxg"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 hover:scale-110 transition-transform duration-300 shadow-lg"
                title="YouTube"
              >
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="opacity-80 hover:opacity-100 transition-opacity duration-300">
            <p className="text-gray-400 text-base">
              © {new Date().getFullYear()} Sindh Agriculture University
            </p>
            <p className="text-gray-500 text-sm mt-2 tracking-wide">
              Virtual Campus Tour - Final Year Project
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
