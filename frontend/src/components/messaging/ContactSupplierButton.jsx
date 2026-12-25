import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessagesSquare } from 'lucide-react';
import { Button, Modal, Textarea } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { AUTH_ROUTES } from 'data/auth';
import { startInquiry } from 'services/messageService';
import { MESSAGE_MAX } from 'services/rules';

const BODY_MIN = 2;

/**
 * "Contacter le fournisseur" on the public product and supplier pages: a
 * merchant asks a question before buying (services/messageService
 * startInquiry, the conversation then lives in its Messages page). A visitor
 * is sent to sign in and comes back; admins and suppliers do not see it.
 */
export function ContactSupplierButton({ supplier, product, variant = 'outline', fullWidth, className }) {
  const { user } = useAuth();
  const location = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const fieldRef = useRef(null);

  if (user && user.role !== 'commercant') return null;
  const icon = <MessagesSquare className="h-4 w-4" aria-hidden="true" />;

  if (!user) {
    return (
      <Button as={Link} to={AUTH_ROUTES.login} state={{ from: location.pathname + location.search }} variant={variant} fullWidth={fullWidth} leftIcon={icon} className={className}>
        Contacter le fournisseur
      </Button>
    );
  }

  const close = () => {
    setOpen(false);
    setBody('');
  };

  const send = async (event) => {
    event.preventDefault();
    if (body.trim().length < BODY_MIN) return;
    setSending(true);
    try {
      await startInquiry({ supplierId: supplier.id, productId: product?.id, body });
      close();
      toast.success('Message envoyé', { description: `${supplier.name} vous répondra dans Espace commerçant › Messages.` });
    } catch (error) {
      toast.danger('Envoi impossible', { description: error.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Button variant={variant} fullWidth={fullWidth} leftIcon={icon} className={className} onClick={() => setOpen(true)}>
        Contacter le fournisseur
      </Button>
      <Modal
        open={open}
        onClose={close}
        initialFocusRef={fieldRef}
        title={`Écrire à ${supplier.name}`}
        description={product ? `Votre question sur « ${product.name} ». La réponse arrive dans vos messages.` : 'Une question avant de commander ? La réponse arrive dans vos messages.'}
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              Annuler
            </Button>
            <Button type="submit" form="contact-supplier-form" loading={sending} disabled={body.trim().length < BODY_MIN}>
              Envoyer
            </Button>
          </>
        }
      >
        <form id="contact-supplier-form" onSubmit={send} noValidate>
          <Textarea
            ref={fieldRef}
            label="Votre message"
            required
            rows={5}
            maxLength={MESSAGE_MAX}
            value={body}
            placeholder={product ? 'Ex. Pouvez-vous livrer 50 cartons à Casablanca la semaine prochaine ?' : 'Ex. Proposez-vous des prix pour des commandes régulières ?'}
            onChange={(event) => setBody(event.target.value)}
          />
        </form>
      </Modal>
    </>
  );
}
