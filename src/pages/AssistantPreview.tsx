import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause } from 'lucide-react';
import {
  PageTransition,
  Section,
  Display,
  Heading,
  Body,
  Label,
  Button,
  Badge,
} from '../components';
import {
  KisanMitra,
  type KisanMitraSize,
} from '../components/assistant/KisanMitra';
import {
  ASSISTANT_NAME,
  KISAN_MITRA_STATES,
  type KisanMitraState,
} from '../components/assistant/constants';
import { cn } from '../lib/cn';

type PreviewSurface = 'ivory' | 'sage' | 'forest';

const SURFACE_STYLES: Record<PreviewSurface, string> = {
  ivory: 'bg-ivory-50 text-ink-900 border-ink-900/12',
  sage: 'bg-sage-300/35 text-ink-900 border-ink-900/12',
  forest: 'bg-forest-900 text-ivory-50 border-forest-900',
};

/**
 * Interactive preview studio for Kisan Mitra character poses, Framer Motion
 * breathing/blinking/crossfade behaviors, and FasalKart palette integration.
 */
export function AssistantPreview() {
  const { t } = useTranslation();
  const [activeState, setActiveState] = useState<KisanMitraState>('idle');
  const [surface, setSurface] = useState<PreviewSurface>('ivory');
  const [size, setSize] = useState<KisanMitraSize>('xl');
  const [autoCycle, setAutoCycle] = useState(false);

  useEffect(() => {
    if (!autoCycle) return;
    const id = window.setInterval(() => {
      setActiveState((prev) => {
        const idx = KISAN_MITRA_STATES.indexOf(prev);
        return KISAN_MITRA_STATES[(idx + 1) % KISAN_MITRA_STATES.length];
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, [autoCycle]);

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 bg-ivory-50 min-h-screen">
        <Section reveal={false} className="pt-0 pb-12 lg:pb-16">
          <div className="editorial-grid items-end gap-y-6 pb-10 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-8 space-y-4">
              <Label accent>{t('assistant.preview.eyebrow')}</Label>
              <Display size="lg" reveal>
                {ASSISTANT_NAME}
              </Display>
              <Body className="max-w-2xl">
                {t('assistant.preview.subtitle', { name: ASSISTANT_NAME })}
              </Body>
            </div>
            <div className="col-span-12 lg:col-span-4 flex lg:justify-end">
              <Badge tone="forest" dot>
                {t('assistant.preview.activeStateLabel')}:{' '}
                {t(`assistant.preview.states.${activeState}.label`)}
              </Badge>
            </div>
          </div>
        </Section>

        <Section reveal={false} className="pt-0 pb-16">
          <div className="editorial-grid gap-y-10 items-start">
            {/* Stage */}
            <div className="col-span-12 lg:col-span-7">
              <div
                className={cn(
                  'relative rounded-card border p-6 sm:p-10 min-h-[420px] sm:min-h-[480px] flex flex-col items-center justify-between transition-colors duration-500 ease-editorial overflow-hidden',
                  SURFACE_STYLES[surface]
                )}
              >
                <div className="w-full flex items-center justify-between gap-4">
                  <span
                    className={cn(
                      'font-sans text-[11px] font-medium uppercase tracking-[0.12em]',
                      surface === 'forest' ? 'text-sage-300' : 'text-stone-500'
                    )}
                  >
                    {ASSISTANT_NAME} · {activeState}
                  </span>
                  <span
                    className={cn(
                      'font-sans text-xs',
                      surface === 'forest' ? 'text-ivory-50/75' : 'text-stone-500'
                    )}
                  >
                    {t(`assistant.preview.states.${activeState}.description`)}
                  </span>
                </div>

                <div className="my-4 flex items-center justify-center">
                  <KisanMitra state={activeState} size={size} />
                </div>

                <div
                  className={cn(
                    'w-full pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs',
                    surface === 'forest'
                      ? 'border-ivory-50/15 text-sage-300'
                      : 'border-ink-900/10 text-stone-500'
                  )}
                >
                  <span>{t('assistant.preview.motionNote')}</span>
                  <span className="tabular-nums">WebP · 200ms crossfade</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="col-span-12 lg:col-span-5 space-y-8">
              {/* Pose State Buttons */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <Label>{t('assistant.preview.stateControls')}</Label>
                  <button
                    type="button"
                    onClick={() => setAutoCycle((prev) => !prev)}
                    aria-pressed={autoCycle}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill border border-ink-900/15 text-xs font-medium text-forest-900 hover:border-forest-900 transition-colors cursor-pointer"
                  >
                    {autoCycle ? (
                      <>
                        <Pause className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{t('assistant.preview.stopCycle')}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{t('assistant.preview.autoCycle')}</span>
                      </>
                    )}
                  </button>
                </div>

                <div
                  role="group"
                  aria-label={t('assistant.preview.stateControls')}
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5"
                >
                  {KISAN_MITRA_STATES.map((poseState) => {
                    const isActive = activeState === poseState;
                    return (
                      <Button
                        key={poseState}
                        variant={isActive ? 'primary' : 'secondary'}
                        size="sm"
                        arrow="none"
                        magnetic={false}
                        onClick={() => {
                          setAutoCycle(false);
                          setActiveState(poseState);
                        }}
                        aria-label={t(`assistant.preview.states.${poseState}.label`)}
                        className="w-full justify-start"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'w-1.5 h-1.5 rounded-full',
                              isActive ? 'bg-ochre-500' : 'bg-forest-900/35'
                            )}
                          />
                          <span>
                            {t(`assistant.preview.states.${poseState}.label`)}
                          </span>
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Surface Backdrop Controls */}
              <div className="space-y-3 pt-6 border-t border-ink-900/12">
                <Label>{t('assistant.preview.surfaceLabel')}</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(['ivory', 'sage', 'forest'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSurface(opt)}
                      aria-pressed={surface === opt}
                      className={cn(
                        'min-h-[40px] px-3 py-2 rounded-pill border text-xs font-medium transition-colors cursor-pointer',
                        surface === opt
                          ? 'bg-forest-900 text-ivory-50 border-forest-900'
                          : 'bg-transparent text-ink-900 border-ink-900/20 hover:border-forest-900'
                      )}
                    >
                      {t(`assistant.preview.surfaces.${opt}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Controls */}
              <div className="space-y-3 pt-6 border-t border-ink-900/12">
                <Label>{t('assistant.preview.sizeLabel')}</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(['sm', 'md', 'xl'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSize(opt)}
                      aria-pressed={size === opt}
                      className={cn(
                        'min-h-[40px] px-3 py-2 rounded-pill border text-xs font-medium uppercase tracking-wide transition-colors cursor-pointer',
                        size === opt
                          ? 'bg-forest-900 text-ivory-50 border-forest-900'
                          : 'bg-transparent text-ink-900 border-ink-900/20 hover:border-forest-900'
                      )}
                    >
                      {t(`assistant.preview.sizes.${opt}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Section>

        {/* All-states quick inspection grid */}
        <Section divider className="pt-14 pb-20">
          <div className="space-y-8">
            <div className="space-y-2">
              <Label accent>{t('assistant.preview.allPosesEyebrow')}</Label>
              <Heading size="md">{t('assistant.preview.allPosesTitle')}</Heading>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {KISAN_MITRA_STATES.map((poseState) => {
                const selected = activeState === poseState;
                return (
                  <button
                    key={poseState}
                    type="button"
                    onClick={() => {
                      setAutoCycle(false);
                      setActiveState(poseState);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      'text-left rounded-card border p-4 transition-colors duration-300 cursor-pointer flex flex-col items-center gap-3',
                      selected
                        ? 'border-forest-900 bg-sage-300/25'
                        : 'border-ink-900/12 bg-ivory-50 hover:border-forest-900/45'
                    )}
                  >
                    <KisanMitra state={poseState} size="sm" showShadow={false} />
                    <div className="w-full pt-2 border-t border-ink-900/10 text-center">
                      <p className="font-sans text-xs font-medium text-ink-900">
                        {t(`assistant.preview.states.${poseState}.label`)}
                      </p>
                      <p className="font-sans text-[11px] text-stone-500 mt-0.5 line-clamp-2">
                        {t(`assistant.preview.states.${poseState}.description`)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Section>
      </div>
    </PageTransition>
  );
}

export default AssistantPreview;
