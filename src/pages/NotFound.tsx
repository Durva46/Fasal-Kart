import { PageTransition, Display, Body, Label, Button } from '../components';

/**
 * Refined typography-only 404 Not Found page.
 */
export function NotFound() {
  return (
    <PageTransition>
      <div className="pt-32 lg:pt-44 pb-section-lg bg-ivory-50">
        <div className="editorial-container">
          <div className="editorial-grid items-end hairline-divider pt-10 gap-y-8">
            <div className="col-span-12 lg:col-span-7 space-y-5">
              <Label accent>404 · Unlisted Route</Label>
              <Display size="2xl">404</Display>
              <Display size="lg">This page could not be located.</Display>
            </div>

            <div className="col-span-12 lg:col-span-5 space-y-6">
              <Body>
                The route you requested is unlisted or has moved. Return to the
                editorial home ledger or explore the seasonal catalog.
              </Body>
              <div className="flex flex-wrap items-center gap-6">
                <Button variant="primary" to="/">
                  Return Home
                </Button>
                <Button variant="text" to="/marketplace">
                  Explore Marketplace
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default NotFound;
