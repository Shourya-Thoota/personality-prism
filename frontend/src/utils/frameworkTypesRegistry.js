import { traitMosaicTypes, traitMosaicDimensions } from '@/components/test/traitMosaicQuestionsData';
import { decisionLensTypes, decisionLensDimensions } from '@/components/test/decisionLensQuestionsData';
import { emotionalNavigationTypes, emotionalNavigationDimensions } from '@/components/test/emotionalNavigationQuestionsData';
import { goalMomentumTypes, goalMomentumDimensions } from '@/components/test/goalMomentumQuestionsData';
import { motiveEngineTypes, motiveEngineDimensions } from '@/components/test/motiveEngineQuestionsData';
import { socialSignatureTypes, socialSignatureDimensions } from '@/components/test/socialSignatureQuestionsData';
import { adaptiveMindsetTypes, adaptiveMindsetDimensions } from '@/components/test/adaptiveMindsetQuestionsData';
import { valuesCompassTypes, valuesCompassDimensions } from '@/components/test/valuesCompassQuestionsData';

// Keyed by the same snake_case framework id used in frameworks.js.
export const FRAMEWORK_TYPES = {
  trait_mosaic: { types: traitMosaicTypes, dimensions: traitMosaicDimensions },
  decision_lens: { types: decisionLensTypes, dimensions: decisionLensDimensions },
  emotional_navigation: { types: emotionalNavigationTypes, dimensions: emotionalNavigationDimensions },
  goal_momentum: { types: goalMomentumTypes, dimensions: goalMomentumDimensions },
  motive_engine: { types: motiveEngineTypes, dimensions: motiveEngineDimensions },
  social_signature: { types: socialSignatureTypes, dimensions: socialSignatureDimensions },
  adaptive_mindset: { types: adaptiveMindsetTypes, dimensions: adaptiveMindsetDimensions },
  values_compass: { types: valuesCompassTypes, dimensions: valuesCompassDimensions },
};
