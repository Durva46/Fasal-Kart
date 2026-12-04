export interface CreatorLinks {
  linkedin: string;
  github: string;
  email: string;
}

export type CreatorFeatureId =
  | 'marketplace'
  | 'marketPricesForecast'
  | 'cropCalendar'
  | 'kisanMitra'
  | 'multilingual'
  | 'lowData';

export interface CreatorFeature {
  id: CreatorFeatureId;
  titleKey: string;
  title: string;
  descriptionKey: string;
  description: string;
  to: string;
}

export interface CreatorAcknowledgement {
  name: string;
  role?: string;
}

export interface CreatorData {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  university: string;
  shortBio: string;
  whyIBuiltThis: string;
  photo: string;
  photoAlt: string;
  links: CreatorLinks;
  whatILearned: string[];
  features: CreatorFeature[];
  skills: string[];
  acknowledgements: CreatorAcknowledgement[];
}

/**
 * Single editable source of truth for the "About the Creator" page (/about).
 * Update any field here without modifying page layout components.
 */
export const CREATOR_DATA: CreatorData = {
  name: 'Durva Patel',
  firstName: 'Durva',
  initials: 'DP',
  role: 'AIML Student, Designer and Developer',
  university: 'Charotar University of Science and Technology (CHARUSAT)',
  shortBio:
    'I am Durva Patel, an AIML student at CHARUSAT. I designed, built and deployed FasalKart entirely on my own, combining machine learning, voice technology and thoughtful design to make everyday farming tasks simpler.',
  whyIBuiltThis:
    'From the very first day of engineering, I have wanted to help make India a country where every person can connect with technology and use it to make everyday tasks and life easier. FasalKart is my first step toward that goal, starting with the people who feed the nation: our farmers.',
  photo: 'src/assets/creator/durva.jpg',
  photoAlt: 'Portrait of Durva Patel',
  links: {
    linkedin: 'https://www.linkedin.com/in/durva-patel-616650374/',
    github: 'https://github.com/Durva46/Fasal-Kart',
    email: 'durva.ai25@gmail.com',
  },
  whatILearned: [
    'How to train and evaluate a price forecasting model, comparing it with a simple baseline and being honest about its accuracy and limits.',
    'How to build a voice-enabled assistant with speech recognition, speech output and a language model, and how to keep it reliable with an offline fallback.',
    'How to design for real users: multiple languages, slow internet and simple, trustworthy interfaces, then deploy and debug on Vercel.',
  ],
  features: [
    {
      id: 'marketplace',
      titleKey: 'aboutCreator.features.marketplace.title',
      title: 'Marketplace',
      descriptionKey: 'aboutCreator.features.marketplace.description',
      description: 'Searchable catalog of seeds, fertilizers, tools and equipment with persistent cart and checkout.',
      to: '/marketplace',
    },
    {
      id: 'marketPricesForecast',
      titleKey: 'aboutCreator.features.marketPricesForecast.title',
      title: 'Market Prices with ML Price Forecast',
      descriptionKey: 'aboutCreator.features.marketPricesForecast.description',
      description: 'Mandi rate tables paired with 4-week price forecast bands and baseline error comparisons.',
      to: '/market-prices',
    },
    {
      id: 'cropCalendar',
      titleKey: 'aboutCreator.features.cropCalendar.title',
      title: 'Crop Calendar and Reminders',
      descriptionKey: 'aboutCreator.features.cropCalendar.description',
      description: 'Stage-by-stage crop scheduler with calendar downloads and browser reminder alerts.',
      to: '/crop-calendar',
    },
    {
      id: 'kisanMitra',
      titleKey: 'aboutCreator.features.kisanMitra.title',
      title: 'Kisan Mitra voice assistant and guided tour',
      descriptionKey: 'aboutCreator.features.kisanMitra.description',
      description: 'Voice-ready bilingual guide with offline FAQ fallback and interactive site walkthrough.',
      to: '/assistant-preview',
    },
    {
      id: 'multilingual',
      titleKey: 'aboutCreator.features.multilingual.title',
      title: 'Four languages (English, Hindi, Marathi, Gujarati)',
      descriptionKey: 'aboutCreator.features.multilingual.description',
      description: 'Persistent interface translations written in clear, everyday language for growers.',
      to: '/settings',
    },
    {
      id: 'lowData',
      titleKey: 'aboutCreator.features.lowData.title',
      title: 'Low Data Mode',
      descriptionKey: 'aboutCreator.features.lowData.description',
      description: 'Lightweight WebP imagery, system fonts and reduced motion for slower rural networks.',
      to: '/settings',
    },
  ],
  skills: [
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Framer Motion',
    'GSAP',
    'Python',
    'scikit-learn',
    'statsmodels',
    'Recharts',
    'react-i18next',
    'Web Speech API',
    'Vercel',
  ],
  acknowledgements: [],
};
