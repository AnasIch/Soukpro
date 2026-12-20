import { Reveal } from 'components/motion';
import { EmptyState, SearchIcon } from 'components/ui';

/** Page body for an unknown product, category or supplier. */
export function NotFound({ title, description, action }) {
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-section">
      <title>{`${title} · SoukPro`}</title>
      <Reveal preset="fadeUpSmall" trigger="mount">
        <EmptyState titleAs="h1" icon={<SearchIcon className="h-6 w-6" />} title={title} description={description} action={action} />
      </Reveal>
    </div>
  );
}
