import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const categories = [
  { key: 'books', label: 'Books', desc: 'Textbooks, references & more', icon: '📚' },
  { key: 'notes', label: 'Notes', desc: 'Class notes & study material', icon: '📝' },
  { key: 'reusable', label: 'Reusable', desc: 'Bags, bottles & supplies', icon: '♻️' },
  { key: 'chairs', label: 'Chairs', desc: 'Comfortable seating for study', icon: '🪑' },
  { key: 'table', label: 'Tables', desc: 'Study tables and desks', icon: '🪧' },
  { key: 'others', label: 'Others', desc: 'Miscellaneous items', icon: '📦' },
];

const stagger = { animate: { transition: { staggerChildren: 0.08 } } };
const item = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-[70vh]">
      {/* Hero - PTU style: bold title, tagline, clean background */}
      <section className="relative overflow-hidden bg-ptu-navy text-white py-16 sm:py-24 border-b-4 border-ptu-gold">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23c9a227\' fill-opacity=\'0.06\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-80" />
        <div className="container-custom relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="flex justify-center mb-4">
              <Logo size="lg" className="drop-shadow-md" />
            </div>
            <p className="text-ptu-gold font-semibold text-sm uppercase tracking-widest mb-2">Welcome to</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl leading-tight mb-3">
              PTU Marketplace
            </h1>
            <p className="text-gray-300 text-base sm:text-lg mb-8">
              Discover and purchase verified books, notes, chairs, tables, and supplies curated by the college administration.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                to="/listings"
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-ptu-gold text-ptu-navy font-semibold hover:bg-ptu-gold-light transition-colors shadow-lg"
              >
                Browse listings
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded border-2 border-ptu-gold text-ptu-gold font-semibold hover:bg-ptu-gold/10 transition-colors"
                >
                  Manage Products
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Shop by category - PTU section style */}
      <section className="container-custom py-12 sm:py-16">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-display font-bold text-2xl sm:text-3xl text-ptu-navy mb-2 text-center"
        >
          Shop by category
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-surface-600 text-center mb-8"
        >
          Books, notes, chairs, tables, and more from your campus
        </motion.p>
        <motion.div
          variants={stagger}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6"
        >
          {categories.map((cat) => (
            <motion.div key={cat.key} variants={item}>
              <Link
                to={`/listings?category=${cat.key}`}
                className="block p-6 sm:p-8 rounded-lg bg-white border-2 border-surface-200 shadow-card hover:border-ptu-gold hover:shadow-soft transition-all duration-300 group"
              >
                <span className="text-4xl mb-3 block">{cat.icon}</span>
                <h3 className="font-semibold text-lg text-ptu-navy group-hover:text-ptu-gold transition-colors">{cat.label}</h3>
                <p className="text-surface-500 text-sm mt-1">{cat.desc}</p>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* About Section */}
      <section className="bg-white py-12 sm:py-16 border-t border-surface-200">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ptu-navy mb-4">About Our Platform</h2>
            <p className="text-surface-600 mb-4 text-lg">
              The PTU Marketplace is the official collegiate store platform designed strictly for student convenience. 
            </p>
            <p className="text-surface-600 mb-4">
              Our administration directly manages and verifies every listing available here, ensuring that students only purchase quality, approved materials. 
              Whether you need study desks to outfit your dorm or textbooks for the new semester, we provide safe and secure access to campus resources.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA - PTU style notice block */}
      <section className="container-custom py-12 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-lg border-2 border-ptu-gold bg-ptu-offwhite p-8 sm:p-10 text-center"
        >
          <h2 className="font-display font-bold text-xl sm:text-2xl text-ptu-navy mb-2">Ready to shop?</h2>
          <p className="text-surface-600 mb-6 max-w-md mx-auto">Create an account to securely purchase everything you need for college.</p>
          {!user && (
            <Link to="/register" className="inline-flex px-6 py-3 rounded bg-ptu-navy text-white font-semibold hover:bg-ptu-navy-light transition-colors">
              Get started
            </Link>
          )}
        </motion.div>
      </section>
    </div>
  );
}
