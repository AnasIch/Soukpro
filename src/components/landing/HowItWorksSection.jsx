import { motion } from 'framer-motion';
import { Stagger, StaggerItem } from 'components/motion';
import { steps } from 'data/landing';
import { ease, viewportOnce } from 'utils/motion';
import { featureIcons } from './featureIcons';
import { SectionHeader } from './SectionHeader';

export function HowItWorksSection() {
  return (
    <section id="comment-ca-marche" aria-labelledby="how-title" className="scroll-mt-20 py-section">
      <div className="container-page">
        <SectionHeader
          id="how-title"
          eyebrow="Comment ça marche"
          title="Votre approvisionnement en 3 étapes"
          description="Une seule plateforme pour trouver, comparer et commander auprès de fournisseurs de confiance."
        />

        <Stagger as="ol" step={0.15} className="mt-10 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => {
            const Icon = featureIcons[step.icon];
            return (
              <StaggerItem as="li" key={step.number} preset="fadeUpSmall" className="relative pt-6">
                {/* Progress rule: grey track, primary fill drawn in on scroll */}
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-line" />
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.8, delay: 0.2 + index * 0.25, ease: ease.emphasized }}
                  className="absolute inset-x-0 top-0 h-0.5 origin-left bg-primary rtl:origin-right"
                />
                <div className="flex items-center justify-between">
                  <span className="text-meta font-semibold tabular-nums tracking-eyebrow text-primary-700">
                    Étape {step.number}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface-raised text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <h3 className="mt-4 text-h3 text-content">{step.title}</h3>
                <p className="mt-2 max-w-sm text-body text-content-secondary">{step.description}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
