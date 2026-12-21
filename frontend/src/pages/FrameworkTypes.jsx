import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TypesPageLayout, { TypeCard } from '@/components/types/TypesPageLayout';
import { getFramework } from '@/utils/frameworks';
import { FRAMEWORK_TYPES } from '@/utils/frameworkTypesRegistry';

export default function FrameworkTypes() {
  const { frameworkId } = useParams();
  const framework = getFramework(frameworkId);
  /** @type {{ types: any[], dimensions: any }} */
  const registryEntry = FRAMEWORK_TYPES[frameworkId];

  React.useEffect(() => {
    if (framework) document.title = `${framework.title} Types | Personality Prism`;
  }, [framework]);

  if (!framework || !registryEntry) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4 text-center">
        <div>
          <p className="font-heading text-xl font-semibold text-espresso">Framework not found</p>
          <Link to="/AllTypes" className="mt-3 inline-block text-sm font-semibold text-terracotta">Back to all frameworks</Link>
        </div>
      </div>
    );
  }

  const Icon = framework.icon;
  const { types } = registryEntry;

  return (
    <TypesPageLayout
      title={framework.title}
      subtitle={framework.badge}
      description={framework.overview}
      icon={Icon}
      iconColor={framework.accent}
      filterBar={null}
      stats={[[framework.count.split(' ')[0], 'Types'], [String(framework.questions), 'Questions'], [framework.duration, 'Duration']]}
      ctaText="Ready to find out which one you are?"
      ctaLink={createPageUrl(framework.testPage)}
      ctaButtonText="Take the assessment"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {types.map((type) => (
          <TypeCard
            key={type.id}
            id={type.name.slice(0, 2).toUpperCase()}
            label={type.name}
            sublabel={type.subtitle}
            tagline={type.overview}
            color={framework.accent}
            traits={type.strengths?.slice(0, 3) || []}
            href={`/FrameworkTypeDetail/${framework.id}/${type.id}`}
          />
        ))}
      </div>
    </TypesPageLayout>
  );
}
