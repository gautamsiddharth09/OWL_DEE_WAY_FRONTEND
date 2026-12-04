import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useWhatsAppChat } from '../contexts/WhatsAppChatContext';
import { createWhatsAppUrl } from '../utils/whatsapp';

const welcomeMessage = 'Hello OWL DEE WAY Team! 👋\n\nI\'m interested in your products and would like to know more. Could you please assist me?';

const WhatsAppMark = () => (
  <svg aria-hidden="true" viewBox="0 0 32 32" className="h-7 w-7 fill-current">
    <path d="M16.04 3C8.88 3 3.05 8.82 3.05 15.98c0 2.29.6 4.53 1.74 6.51L3 29l6.67-1.75a12.94 12.94 0 0 0 6.36 1.66h.01c7.16 0 12.99-5.82 12.99-12.98A12.91 12.91 0 0 0 25.22 6.7 12.9 12.9 0 0 0 16.04 3Zm0 23.72h-.01c-1.97 0-3.9-.53-5.58-1.53l-.4-.24-3.96 1.04 1.06-3.86-.26-.4a10.75 10.75 0 0 1-1.65-5.75c0-5.96 4.85-10.81 10.82-10.81 2.89 0 5.6 1.13 7.64 3.17a10.74 10.74 0 0 1 3.17 7.64c0 5.96-4.85 10.81-10.83 10.81Zm5.94-8.1c-.32-.16-1.9-.94-2.2-1.04-.3-.11-.51-.16-.73.16-.21.32-.83 1.04-1.02 1.25-.19.22-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.54-.73-.55h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.68s1.16 3.1 1.32 3.32c.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37Z" />
  </svg>
);

const WhatsAppChat = () => {
  const { currentProduct } = useWhatsAppChat();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const popupRef = useRef(null);
  const productMessage = currentProduct
    ? `I'm interested in ${currentProduct.name}: ${currentProduct.url}`
    : null;
  const message = productMessage ? `${welcomeMessage}\n\n${productMessage}` : welcomeMessage;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    const handlePointerDown = (event) => {
      if (
        !popupRef.current?.contains(event.target)
        && !buttonRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    popupRef.current?.querySelector('button')?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <section
          ref={popupRef}
          id="whatsapp-chat-popup"
          role="dialog"
          aria-modal="false"
          aria-labelledby="whatsapp-chat-title"
          className="whatsapp-popup fixed bottom-[calc(env(safe-area-inset-bottom)+8.75rem)] right-4 z-50 max-h-[calc(100dvh-12rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl bg-white shadow-2xl sm:bottom-24 sm:right-6 sm:max-h-[calc(100dvh-7rem)]"
        >
          <div className="flex items-start justify-between gap-3 rounded-t-2xl bg-[#075E54] p-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15">
                <WhatsAppMark />
              </span>
              <div>
                <h2 id="whatsapp-chat-title" className="text-base font-semibold text-white">Owl Dee Way</h2>
                <p className="mt-0.5 text-xs text-white/80">Typically replies within a few hours</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label="Close WhatsApp chat"
              className="rounded-full p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <X size={18} />
            </button>
          </div>
          <div className="bg-[#f7f4ed] p-4">
            <div className="max-w-[17rem] rounded-2xl rounded-tl-sm bg-white p-3 text-sm leading-relaxed text-ink shadow-sm">
              {welcomeMessage}
            </div>
            {currentProduct && (
              <p className="mt-3 text-xs leading-relaxed text-ink/65">
                Ask us about <span className="font-semibold text-ink">{currentProduct.name}</span>.
              </p>
            )}
            <a
              href={createWhatsAppUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1DA851] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075E54]"
            >
              <WhatsAppMark />
              Start Chat
            </a>
          </div>
        </section>
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? 'Close WhatsApp chat' : 'Open WhatsApp chat'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'whatsapp-chat-popup' : undefined}
        onClick={() => setIsOpen((open) => !open)}
        className="whatsapp-float fixed bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition duration-200 hover:scale-105 hover:bg-[#1DA851] hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075E54] sm:bottom-6 sm:right-6 sm:h-16 sm:w-16"
      >
        {isOpen ? <X size={25} aria-hidden="true" /> : <WhatsAppMark />}
      </button>
    </>
  );
};

export default WhatsAppChat;
