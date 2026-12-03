import { PageTransition, Display, Heading, Body, Label, Button, Section } from '../components';

const PRINCIPLES = [
  {
    index: '01',
    title: 'Verified Input Provenance',
    text: 'Every seed lot and bio-nutrient listed on FasalKart is traced to accredited FPO cooperatives and carries stated germination or nutrient tolerances.',
  },
  {
    index: '02',
    title: 'Transparent Price Discovery',
    text: 'Growers inspect live APMC modal spreads and seven-day arrival trends across regional markets before committing harvest transport.',
  },
  {
    index: '03',
    title: 'Twenty-Four-Hour Settlement',
    text: 'Institutional buyer bids settle directly via IMPS or UPI upon weighbridge confirmation without commission deductions.',
  },
];

/**
 * Editorial About page detailing FasalKart mission, cooperative standards, and support desk.
 */
export function About() {
  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 bg-ivory-50">
        <Section reveal={false} className="pt-0 pb-16 lg:pb-24">
          <div className="editorial-grid items-end gap-y-8 pb-10 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-8 space-y-5">
              <Label accent>About FasalKart</Label>
              <Display size="xl" reveal>
                Built for the people who feed India.
              </Display>
            </div>
            <div className="col-span-12 lg:col-span-4 space-y-4">
              <Body>
                FasalKart is a digital trade and agronomy ledger designed around
                calm clarity—replacing fragmented middlemen with direct market
                infrastructure.
              </Body>
              <Button variant="text" to="/marketplace">
                Explore Marketplace
              </Button>
            </div>
          </div>
        </Section>

        <Section divider className="pt-16">
          <div className="editorial-grid gap-y-12">
            <div className="col-span-12 lg:col-span-4 space-y-2">
              <Label accent>Operating Principles</Label>
              <Heading size="md">Quiet standards across every harvest.</Heading>
            </div>

            <div className="col-span-12 lg:col-span-8 divide-y divide-ink-900/12 border-y border-ink-900/12">
              {PRINCIPLES.map((item) => (
                <div key={item.index} className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-2">
                    <Label>{item.index}</Label>
                  </div>
                  <div className="sm:col-span-10 space-y-2">
                    <Heading as="h3" size="sm">
                      {item.title}
                    </Heading>
                    <Body size="sm">{item.text}</Body>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section surface="forest">
          <div className="editorial-grid gap-y-8 items-end">
            <div className="col-span-12 lg:col-span-7 space-y-4">
              <Label className="text-sage-300" accent>
                Kisan Support Desk
              </Label>
              <Heading size="lg" className="text-ivory-50">
                Direct assistance in English, हिंदी, मराठी, and ગુજરાતી.
              </Heading>
            </div>
            <div className="col-span-12 lg:col-span-5 space-y-2 text-sm text-sage-300 lg:text-right">
              <p className="font-display text-2xl text-ivory-50">1800-123-4567</p>
              <p>namaste@fasalkart.in · Daily 6:00 AM – 10:00 PM</p>
              <p>Regional Hubs: Pune · Nashik · Indore · Ludhiana</p>
            </div>
          </div>
        </Section>
      </div>
    </PageTransition>
  );
}

export default About;
