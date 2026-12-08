import React, { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { siteSettings, submitMessage, user, signIn } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Custom LED Matrix Inquiry');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.title = `Contact Us — ${siteSettings.companyName}`;
    if (user?.displayName && !name) setName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [siteSettings.companyName, user, name, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setErrorMsg('Please enter your name and message.');
      return;
    }
    setErrorMsg('');
    setStatus('sending');
    try {
      await submitMessage({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setStatus('sent');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit message.');
    }
  };

  const whatsappHref = `https://wa.me/${siteSettings.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hello CYBER TRONIC (${subject}): ${message || 'I would like to discuss an LED project.'}`
  )}`;

  return (
    <PublicLayout>
      <section className="pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">Contact Us</h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Reach our Colombo LED engineering &amp; retail desk for quotes, custom patterns, and bulk orders.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 flex flex-col gap-5 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <h2 className="font-headline text-xl font-bold">Colombo Studio Details</h2>

          <div className="flex flex-col gap-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <p className="font-semibold">Telephone</p>
                <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {siteSettings.telephone}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <p className="font-semibold">WhatsApp</p>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs underline underline-offset-4 hover:text-accent"
                >
                  {siteSettings.whatsapp}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <p className="font-semibold">Email</p>
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="font-mono text-xs underline underline-offset-4 hover:text-accent"
                >
                  {siteSettings.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <p className="font-semibold">Address</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {siteSettings.address}
                </p>
                {siteSettings.googleMapsUrl && (
                  <a
                    href={siteSettings.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold underline underline-offset-4 mt-1 inline-block"
                  >
                    Open in Google Maps
                  </a>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 mt-1 shrink-0" />
              <div>
                <p className="font-semibold">Business Hours</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {siteSettings.businessHours}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap gap-3 text-xs font-semibold">
            {siteSettings.facebookUrl && (
              <a href={siteSettings.facebookUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                Facebook
              </a>
            )}
            {siteSettings.instagramUrl && (
              <a href={siteSettings.instagramUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                Instagram
              </a>
            )}
            {siteSettings.youtubeUrl && (
              <a href={siteSettings.youtubeUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                YouTube
              </a>
            )}
            {siteSettings.tiktokUrl && (
              <a href={siteSettings.tiktokUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                TikTok
              </a>
            )}
          </div>
        </section>

        <section className="lg:col-span-7 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <h2 className="font-headline text-xl font-bold mb-4">Send a Message</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Phone / WhatsApp</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Message *</span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your LED pixel dimensions, power budget, or order..."
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
              />
            </label>

            {errorMsg && <p className="text-xs text-error">{errorMsg}</p>}
            {status === 'sent' && (
              <p className="text-xs text-success dark:text-accent font-semibold">
                Message submitted to CYBER TRONIC Admin Inbox.
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              {user ? (
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-sm font-semibold transition-colors"
                >
                  {status === 'sending' ? 'Sending...' : 'Submit Inquiry'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => signIn()}
                  className="px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
                >
                  Sign in with Google to Save Inquiry
                </button>
              )}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-2.5 rounded-full bg-accent text-on-accent text-sm font-semibold"
              >
                Chat on WhatsApp
              </a>
            </div>
          </form>
        </section>
      </div>
    </PublicLayout>
  );
};
