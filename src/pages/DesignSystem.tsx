import { useState } from 'react';
import { Info } from 'lucide-react';
import {
  Button,
  Display,
  Heading,
  Body,
  Label,
  Input,
  Select,
  Checkbox,
  RangeSlider,
  Card,
  Tag,
  Badge,
  Modal,
  Drawer,
  Tooltip,
  Skeleton,
  Section,
} from '../components';
import { useScrollProgress } from '../hooks/useScrollProgress';

const COLOR_TOKENS = [
  { name: 'Forest 900', hex: '#0E2418', varName: '--color-forest-900', swatch: 'bg-forest-900', role: 'Primary dark' },
  { name: 'Forest 700', hex: '#1F4D36', varName: '--color-forest-700', swatch: 'bg-forest-700', role: 'Secondary forest' },
  { name: 'Sage 300', hex: '#B7C4B0', varName: '--color-sage-300', swatch: 'bg-sage-300', role: 'Muted botanical' },
  { name: 'Ivory 50', hex: '#F7F4EC', varName: '--color-ivory-50', swatch: 'bg-ivory-50', role: 'Canvas background' },
  { name: 'Ink 900', hex: '#121212', varName: '--color-ink-900', swatch: 'bg-ink-900', role: 'Primary typography' },
  { name: 'Stone 500', hex: '#6B6B66', varName: '--color-stone-500', swatch: 'bg-stone-500', role: 'Secondary copy' },
  { name: 'Ochre 500', hex: '#B8923E', varName: '--color-ochre-500', swatch: 'bg-ochre-500', role: 'Restrained accent' },
];

/**
 * Hidden /design-system reference page documenting tokens, primitives, motion, and hooks.
 */
export function DesignSystem() {
  const { percent } = useScrollProgress();

  const [inputValue, setInputValue] = useState('');
  const [selectValue, setSelectValue] = useState('rabi');
  const [checked, setChecked] = useState(true);
  const [sliderValue, setSliderValue] = useState(4200);
  const [activeTag, setActiveTag] = useState('Grains');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="bg-ivory-50 text-ink-900 min-h-screen">
      {/* Intro Header */}
      <Section reveal={false} className="pt-28 pb-16 lg:pt-36 lg:pb-24">
        <div className="editorial-grid items-end">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <Label accent>Hidden Route · /design-system</Label>
            <Display size="xl" reveal>
              FasalKart Editorial System
            </Display>
          </div>

          <div className="col-span-12 lg:col-span-4 mt-8 lg:mt-0 space-y-4">
            <Body size="base">
              Foundational primitives engineered for quiet confidence, generous
              whitespace, restrained color, and precise cubic-bezier motion.
            </Body>
            <div className="flex items-center justify-between pt-3 border-t border-ink-900/12 text-xs text-stone-500">
              <span>Scroll Progress (Lenis + Framer)</span>
              <span className="font-medium text-ink-900 tabular-nums">{percent}%</span>
            </div>
          </div>
        </div>
      </Section>

      {/* 01 · Color System */}
      <Section divider>
        <div className="editorial-grid gap-y-10">
          <div className="col-span-12 lg:col-span-4 space-y-2">
            <Label>01 · Color System</Label>
            <Heading size="md">Restrained Natural Palette</Heading>
            <Body size="sm">
              Defined as CSS custom properties and Tailwind tokens. Ochre 500 is
              reserved strictly for key highlights.
            </Body>
          </div>

          <div className="col-span-12 lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {COLOR_TOKENS.map((token) => (
              <div
                key={token.name}
                className="rounded-card border border-ink-900/12 overflow-hidden bg-ivory-50"
              >
                <div
                  className={`h-20 w-full border-b border-ink-900/10 ${token.swatch}`}
                />
                <div className="p-3.5 space-y-1">
                  <p className="font-sans text-xs font-medium text-ink-900">
                    {token.name}
                  </p>
                  <p className="font-sans text-[11px] text-stone-500 tabular-nums">
                    {token.hex}
                  </p>
                  <p className="font-sans text-[11px] text-stone-500 truncate">
                    {token.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 02 · Typography */}
      <Section divider>
        <div className="editorial-grid gap-y-10">
          <div className="col-span-12 lg:col-span-4 space-y-2">
            <Label>02 · Typography</Label>
            <Heading size="md">Fraunces &amp; Inter</Heading>
            <Body size="sm">
              Modular editorial scale up to 120px display headlines with tight
              tracking and 1.6 body line-height.
            </Body>
          </div>

          <div className="col-span-12 lg:col-span-8 space-y-8">
            <div className="pb-6 border-b border-ink-900/12 space-y-2">
              <Label>Display · 2XL (72–120px)</Label>
              <Display size="2xl">Harvest</Display>
            </div>

            <div className="pb-6 border-b border-ink-900/12 space-y-2">
              <Label>Heading · LG (Fraunces)</Label>
              <Heading size="lg">
                Direct mandi liquidity for India&apos;s growers.
              </Heading>
            </div>

            <div className="space-y-2">
              <Label>Body · Inter (1.6 Line Height)</Label>
              <Body size="lg" tone="ink">
                Every lot listed on FasalKart carries verified moisture grading,
                transparent regional APMC benchmarks, and same-day digital
                settlement.
              </Body>
            </div>
          </div>
        </div>
      </Section>

      {/* 03 · Buttons */}
      <Section divider>
        <div className="editorial-grid gap-y-10">
          <div className="col-span-12 lg:col-span-4 space-y-2">
            <Label>03 · Actions</Label>
            <Heading size="md">Magnetic Buttons</Heading>
            <Body size="sm">
              999px pill radius exclusively on buttons, with subtle magnetic
              cursor attraction and animated thin-stroke arrows.
            </Body>
          </div>

          <div className="col-span-12 lg:col-span-8 space-y-8">
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" size="lg">
                Primary Action
              </Button>
              <Button variant="secondary" size="lg" arrow="up-right">
                Secondary Outline
              </Button>
              <Button variant="text">Editorial Text Link</Button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-ink-900/12">
              <Button variant="primary" size="sm">
                Small Pill
              </Button>
              <Button variant="secondary" size="md" loading>
                Processing
              </Button>
              <Button variant="primary" size="md" disabled>
                Disabled
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* 04 · Form Controls */}
      <Section divider>
        <div className="editorial-grid gap-y-10">
          <div className="col-span-12 lg:col-span-4 space-y-2">
            <Label>04 · Inputs</Label>
            <Heading size="md">Refined Form Controls</Heading>
            <Body size="sm">
              1px hairline borders, quiet focus transitions, and accessible
              labels.
            </Body>
          </div>

          <div className="col-span-12 lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Input
              label="Crop Lot Title"
              placeholder="e.g. Sharbati Wheat · Grade A"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              helperText="Enter variety and quality grade."
            />

            <Select
              label="Agricultural Season"
              value={selectValue}
              onChange={(e) => setSelectValue(e.target.value)}
              options={[
                { value: 'rabi', label: 'Rabi (Winter Harvest)' },
                { value: 'kharif', label: 'Kharif (Monsoon Harvest)' },
                { value: 'zaid', label: 'Zaid (Summer Harvest)' },
              ]}
            />

            <div className="sm:col-span-2 pt-2">
              <RangeSlider
                label="Target Modal Benchmark"
                min={1000}
                max={10000}
                step={100}
                value={sliderValue}
                onChange={setSliderValue}
                formatValue={(v) => `₹${v.toLocaleString('en-IN')} / qtl`}
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <Checkbox
                label="Verified Soil Health Certificate Attached"
                description="Enable direct institutional buyer bids with faster settlement."
                checked={checked}
                onChange={setChecked}
              />
            </div>
          </div>
        </div>
      </Section>

      {/* 05 · Editorial Cards */}
      <Section divider>
        <div className="editorial-grid gap-y-10">
          <div className="col-span-12 lg:col-span-4 space-y-2">
            <Label>05 · Cards &amp; Imagery</Label>
            <Heading size="md">12px Hairline Cards</Heading>
            <Body size="sm">
              Clip-path image reveal with subtle 1.1 to 1.0 scale settle and
              slow zoom on hover.
            </Body>
          </div>

          <div className="col-span-12 lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card
              clipReveal
              image="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80"
              imageAlt="Golden Indian wheat harvest in natural sunlight"
              eyebrow={<Badge tone="ochre" dot>Rabi Benchmark</Badge>}
              title="Sharbati Wheat · Sehore"
              description="Direct-from-farm lot inspected for 11.4% grain moisture and zero admixture."
              footer={
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink-900 tabular-nums">
                    ₹2,740 / qtl
                  </span>
                  <Button variant="text">Inspect Lot</Button>
                </div>
              }
            />

            <Card
              clipReveal
              image="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80"
              imageAlt="Green terraced farmland rows at dawn"
              eyebrow={<Badge tone="sage" dot>Soil Advisory</Badge>}
              title="Nashik Drip Protocol"
              description="Precision morning fertigation guide tailored for late-Kharif onion plots."
              footer={
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-500">4 Stages</span>
                  <Button variant="text">Read Guide</Button>
                </div>
              }
            />
          </div>
        </div>
      </Section>

      {/* 06 · Tags, Badges, Overlays & Skeletons */}
      <Section divider>
        <div className="editorial-grid gap-y-10">
          <div className="col-span-12 lg:col-span-4 space-y-2">
            <Label>06 · Feedback &amp; Overlays</Label>
            <Heading size="md">Tags, Modals &amp; Drawers</Heading>
            <Body size="sm">
              Minimal status tokens, hover tooltips, skeleton placeholders, and
              accessible modal/drawer surfaces.
            </Body>
          </div>

          <div className="col-span-12 lg:col-span-8 space-y-8">
            <div className="flex flex-wrap items-center gap-2.5">
              {['Grains', 'Oilseeds', 'Horticulture', 'Equipment'].map((t) => (
                <Tag
                  key={t}
                  active={activeTag === t}
                  onClick={() => setActiveTag(t)}
                >
                  {t}
                </Tag>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="forest" dot>Active Mandi</Badge>
              <Badge tone="ochre" dot>Top Bid</Badge>
              <Badge tone="sage">Organic Lot</Badge>
              <Badge tone="neutral">Archived</Badge>

              <Tooltip content="Verified against daily APMC auction sheets.">
                <button
                  type="button"
                  aria-label="Mandi verification info"
                  className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-ink-900 cursor-pointer"
                >
                  <Info className="w-4 h-4" strokeWidth={1.5} />
                  <span>Hover Tooltip</span>
                </button>
              </Tooltip>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                Open Modal
              </Button>
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                Open Drawer
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-ink-900/12">
              <Skeleton variant="card" />
              <div className="space-y-3 py-2">
                <Skeleton className="w-1/3 h-3" />
                <Skeleton className="w-5/6 h-6" />
                <Skeleton className="w-full" />
                <Skeleton className="w-2/3" />
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Modal & Drawer Previews */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow="Settlement Preview"
        title="Direct Institutional Bid"
        footer={
          <>
            <Button variant="text" arrow="none" onClick={() => setModalOpen(false)}>
              Dismiss
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Confirm Terms
            </Button>
          </>
        }
      >
        <Body>
          Institutional buyers settle funds directly to your verified bank
          account via IMPS within 24 hours of weighbridge confirmation.
        </Body>
      </Modal>

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow="Editorial Drawer"
        title="Cart & Lot Summary"
        footer={
          <Button variant="primary" className="w-full" onClick={() => setDrawerOpen(false)}>
            Continue
          </Button>
        }
      >
        <div className="space-y-4">
          <Body>
            Slide-over panels inherit the Ivory 50 canvas, 1px hairline rules,
            and cubic-bezier(0.16, 1, 0.3, 1) transitions.
          </Body>
          <div className="p-4 rounded-card border border-ink-900/12 space-y-1">
            <Label accent>Selected Category</Label>
            <p className="font-display text-lg text-ink-900">{activeTag}</p>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

export default DesignSystem;
