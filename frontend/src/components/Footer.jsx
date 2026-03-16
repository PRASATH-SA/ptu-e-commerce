import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from './Logo';

const links = [
  { to: '/listings', label: 'Browse Listings' },
  { to: '/listings?category=books', label: 'Books' },
  { to: '/listings?category=notes', label: 'Notes' },
  { to: '/listings?category=reusable', label: 'Reusable Items' },
];

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="bg-ptu-navy text-white mt-auto border-t-2 border-ptu-gold"
    >
      <div className="container-custom py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-lg mb-4 text-white hover:text-ptu-gold-light transition-colors">
              <Logo size="sm" className="flex-shrink-0" />
              PTU
            </Link>
            <p className="text-sm text-gray-300 max-w-xs">Buy and sell used books, notes, and reusable materials within your college. Simple, safe, and sustainable.</p>
          </div>
          <div>
            <h3 className="font-semibold text-ptu-gold mb-3">Quick links</h3>
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-gray-300 hover:text-ptu-gold-light transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-ptu-gold mb-3">Account</h3>
            <ul className="space-y-2">
              <li><Link to="/login" className="text-sm text-gray-300 hover:text-ptu-gold-light transition-colors">Login</Link></li>
              <li><Link to="/register" className="text-sm text-gray-300 hover:text-ptu-gold-light transition-colors">Register</Link></li>
              <li><Link to="/cart" className="text-sm text-gray-300 hover:text-ptu-gold-light transition-colors">Cart</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-ptu-gold mb-3">Contact</h3>
            <p className="text-sm text-gray-300">For support or feedback, reach out through your college portal or admin.</p>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-ptu-navy-light text-center text-sm text-gray-400">
          © {new Date().getFullYear()} PTU. For college use only.
        </div>
        <p className="text-center text-xs text-gray-500 mt-2">Inspired by institutional design.</p>
      </div>
    </motion.footer>
  );
}
