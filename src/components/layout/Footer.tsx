"use client"
import { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowUpRight, Send } from 'lucide-react';
import { useGetContactAndSocialQuery } from '@/lib/redux/api/settingsApi';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const currentYear = new Date().getFullYear();

  const { data: contactData } = useGetContactAndSocialQuery();
  const contact = contactData?.data?.contactAndSocial;

  // Build social links purely from API data — no fallbacks
  const socialLinks = [
    contact?.instagramUrl ? { name: 'Instagram', url: contact.instagramUrl, handle: '@Hansyaeggyart' } : null,
    contact?.facebookUrl ? { name: 'Facebook', url: contact.facebookUrl, handle: '/HansyYaeggy' } : null,
    contact?.tiktokUrl ? { name: 'TikTok', url: contact.tiktokUrl, handle: '@HansyaeggyArt' } : null,
    contact?.youtubeUrl ? { name: 'Youtube', url: contact.youtubeUrl, handle: '@HansyaeggyArt' } : null,
  ].filter(Boolean) as { name: string; url: string; handle: string }[];

  const contactEmail = contact?.email ?? null;
  const contactPhone = contact?.phone ?? null;

  const navSections = [
    {
      title: 'Explore',
      links: [
        { name: 'Gallery', href: '/gallery' },
        { name: 'Custom Portraits', href: '/custom-portrait' },
        { name: 'Artist Products', href: '/artsy-products' },
        { name: 'About', href: '/about' },
      ]
    },
    {
      title: 'Support',
      links: [
        { name: 'Contact', href: '/contact' },
        { name: 'FAQ', href: '/faq' },
      ]
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy', href: '/privacy-policy' },
        { name: 'Terms', href: '/terms-of-service' },
      ]
    }
  ];

  return (
    <footer className="bg-white dark:bg-black text-black dark:text-gray-100 relative overflow-hidden transition-colors duration-300">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-20">
          {/* Left Section - Brand & Newsletter */}
          <div className="lg:col-span-5">
            {/* Brand */}
            <div className="mb-12">
              <h2 className="text-4xl md:text-5xl font-extralight tracking-tighter mb-3">
                Hans Yaeggy
              </h2>
              <h2 className="text-4xl md:text-5xl font-light tracking-tighter italic">
                Fine Arts
              </h2>
              <div className="w-20 h-[1px] bg-black dark:bg-white mt-6 mb-8"></div>
              <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-md">
                Creating timeless art that transforms spaces and captures emotions.
                Every piece tells a story, every stroke holds meaning.
              </p>
            </div>
          </div>

          {/* Middle Section - Navigation */}
          <div className="lg:col-span-4">
            <div className="grid grid-cols-2 gap-8">
              {navSections.map((section, idx) => (
                <div key={idx}>
                  <h3 className="text-xs uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400 mb-6">
                    {section.title}
                  </h3>
                  <ul className="space-y-3">
                    {section.links.map((link, linkIdx) => (
                      <li key={linkIdx}>
                        <Link
                          href={link.href}
                          className="text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors text-sm font-light group inline-flex items-center gap-2"
                        >
                          {link.name}
                          <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={1.5} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Right Section - Contact & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400 mb-6">
              Connect
            </h3>

            {/* Contact Info */}
            <div className="space-y-4 mb-10">
              {contactEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-start gap-3 text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors group"
                >
                  <Mail className="h-4 w-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                  <span className="text-sm font-light">{contactEmail}</span>
                </a>
              )}
              {contactPhone && (
                <a
                  href={`tel:${contactPhone}`}
                  className="flex items-start gap-3 text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors group"
                >
                  <Phone className="h-4 w-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                  <span className="text-sm font-light">{contactPhone}</span>
                </a>
              )}
            </div>

            {/* Social Links */}
            <div>
              <div className="space-y-2">
                {socialLinks.map((social, idx) => (
                  <a
                    key={idx}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => setIsHovered(social.name)}
                    onMouseLeave={() => setIsHovered(null)}
                    className="flex items-center justify-between py-2 border-b border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors group"
                  >
                    <span className="text-sm font-light text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-white transition-colors">
                      {social.name}
                    </span>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                      {social.handle}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-500 font-light tracking-wider">
              © reserve | MEDIA LEGACY GROUP LLC
            </p>

            <div className="flex items-center gap-8">
              <Link href="/privacy-policy" className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors tracking-wider">
                Privacy Policy
              </Link>
              <Link href="/terms-of-service" className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors tracking-wider">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 left-1/4 w-px h-full bg-zinc-200 dark:bg-zinc-800 opacity-50"></div>
      <div className="absolute top-0 right-[26%] w-px h-full bg-zinc-200 dark:bg-zinc-800 opacity-50"></div>
    </footer>
  );
}
